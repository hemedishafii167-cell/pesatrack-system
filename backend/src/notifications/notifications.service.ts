import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class NotificationsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationsService.name);
  private schedulerTimer?: NodeJS.Timeout;
  private schedulerRunning = false;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    const configuredInterval = Number(process.env.NOTIFICATION_SCAN_INTERVAL_MS ?? 300000);
    const intervalMs = Number.isFinite(configuredInterval)
      ? Math.max(60000, configuredInterval)
      : 300000;

    // Run once after startup, then periodically even when no user has the UI open.
    void this.runScheduledScan();
    this.schedulerTimer = setInterval(() => void this.runScheduledScan(), intervalMs);
    this.schedulerTimer.unref?.();
    this.logger.log(`Background notification scheduler started (every ${intervalMs} ms)`);
  }

  onModuleDestroy() {
    if (this.schedulerTimer) clearInterval(this.schedulerTimer);
  }

  private async runScheduledScan() {
    if (this.schedulerRunning) return;
    this.schedulerRunning = true;
    try {
      const users = await this.prisma.user.findMany({ select: { id: true } });
      for (const user of users) {
        try {
          await this.refreshFromFinancialData(user.id);
        } catch (error) {
          this.logger.error(`Notification scan failed for user ${user.id}`, error instanceof Error ? error.stack : String(error));
        }
      }
      this.logger.debug(`Background notification scan completed for ${users.length} user(s)`);
    } catch (error) {
      this.logger.error('Background notification scan failed', error instanceof Error ? error.stack : String(error));
    } finally {
      this.schedulerRunning = false;
    }
  }

  private dayStart(date: Date) { return new Date(date.getFullYear(), date.getMonth(), date.getDate()); }

  async list(userId: string) {
    await this.refreshFromFinancialData(userId);
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: [{ readAt: 'asc' }, { createdAt: 'desc' }],
      take: 50,
    });
  }

  async unreadCount(userId: string) {
    await this.refreshFromFinancialData(userId);
    return { count: await this.prisma.notification.count({ where: { userId, readAt: null } }) };
  }

  async markRead(userId: string, id: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId, readAt: null },
      data: { readAt: new Date() },
    });
  }

  async markAllRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
  }

  private async upsert(userId: string, eventKey: string, type: string, title: string, message: string, dueAt?: Date | null) {
    await this.prisma.notification.upsert({
      where: { userId_eventKey: { userId, eventKey } },
      create: { userId, eventKey, type, title, message, dueAt: dueAt ?? null },
      update: { title, message, dueAt: dueAt ?? null },
    });
  }

  private async refreshFromFinancialData(userId: string) {
    const today = this.dayStart(new Date());
    const horizon = new Date(today);
    horizon.setDate(horizon.getDate() + 7);

    const [bills, debts, budgets, goals] = await Promise.all([
      this.prisma.recurringBill.findMany({ where: { userId, isActive: true, nextDueDate: { lte: horizon } }, select: { id: true, name: true, nextDueDate: true, amount: true, currency: true } }),
      this.prisma.debt.findMany({ where: { userId, status: 'OPEN', dueDate: { lte: horizon } }, select: { id: true, personName: true, direction: true, dueDate: true, amount: true, currency: true, payments: { select: { amount: true } } } }),
      this.prisma.budget.findMany({ where: { userId, monthStart: { lte: today } }, include: { category: { select: { name: true } } } }),
      this.prisma.savingsGoal.findMany({ where: { userId }, include: { contributions: { select: { amount: true } } } }),
    ]);

    for (const bill of bills) {
      const due = this.dayStart(new Date(bill.nextDueDate));
      const days = Math.round((due.getTime() - today.getTime()) / 86400000);
      const status = days < 0 ? 'overdue' : days === 0 ? 'due today' : `due in ${days} day(s)`;
      await this.upsert(userId, `bill:${bill.id}:${due.toISOString().slice(0, 10)}`, 'BILL', days < 0 ? 'Bill overdue' : 'Bill payment reminder',
        `${bill.name} is ${status}. Amount: ${bill.currency} ${Number(bill.amount).toLocaleString('en-US')}.`, due);
    }

    for (const debt of debts) {
      if (!debt.dueDate) continue;
      const due = this.dayStart(new Date(debt.dueDate));
      const outstanding = Number(debt.amount) - debt.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      if (outstanding <= 0) continue;
      const days = Math.round((due.getTime() - today.getTime()) / 86400000);
      const status = days < 0 ? 'overdue' : days === 0 ? 'due today' : `due in ${days} day(s)`;
      const receive = debt.direction === 'OWED_TO_ME';
      await this.upsert(userId, `debt:${debt.id}:${due.toISOString().slice(0, 10)}`, 'DEBT',
        receive ? 'Debt collection reminder' : 'Debt payment reminder',
        `${receive ? 'Collect from' : 'Pay'} ${debt.personName}: ${status}. Outstanding: ${debt.currency} ${outstanding.toLocaleString('en-US')}.`, due);
    }

    for (const goal of goals) {
      const target = Number(goal.targetAmount);
      const saved = goal.contributions.reduce((sum, contribution) => sum + Number(contribution.amount), 0);
      const progress = target > 0 ? saved / target * 100 : 0;
      const milestone = progress >= 100 ? 100 : progress >= 75 ? 75 : progress >= 50 ? 50 : 0;
      if (milestone) {
        await this.upsert(userId, `goal:${goal.id}:milestone:${milestone}`, 'SAVINGS',
          milestone === 100 ? 'Savings goal achieved' : `Savings goal ${milestone}% complete`,
          `${goal.name} has reached ${progress.toFixed(0)}% of its ${goal.currency} ${target.toLocaleString('en-US')} target.`);
      }
      if (goal.targetDate) {
        const due = this.dayStart(new Date(goal.targetDate));
        if (due <= horizon) {
          const days = Math.round((due.getTime() - today.getTime()) / 86400000);
          await this.upsert(userId, `goal:${goal.id}:target:${due.toISOString().slice(0, 10)}`, 'SAVINGS',
            days < 0 ? 'Savings goal target date passed' : 'Savings goal target date approaching',
            `${goal.name} target date is ${days < 0 ? 'past due' : days === 0 ? 'today' : `in ${days} day(s)`}. Current progress: ${progress.toFixed(0)}%.`, due);
        }
      }
    }

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    for (const budget of budgets.filter(b => new Date(b.monthStart).getTime() === monthStart.getTime())) {
      const spent = await this.prisma.financialTransaction.aggregate({
        where: { userId, type: 'EXPENSE', status: 'POSTED', categoryId: budget.categoryId, currency: budget.currency, occurredAt: { gte: monthStart, lte: new Date() } },
        _sum: { amount: true },
      });
      const limit = Number(budget.amount);
      const actual = Number(spent._sum.amount ?? 0);
      if (limit <= 0) continue;
      const percent = actual / limit * 100;
      const threshold = percent >= 100 ? 100 : percent >= 80 ? 80 : percent >= 50 ? 50 : 0;
      if (!threshold) continue;
      await this.upsert(userId, `budget:${budget.id}:${monthStart.toISOString().slice(0, 10)}:${threshold}`, 'BUDGET',
        threshold === 100 ? 'Budget limit reached' : `Budget ${threshold}% used`,
        `${budget.category.name} budget has used ${percent.toFixed(0)}% (${budget.currency} ${actual.toLocaleString('en-US')} of ${limit.toLocaleString('en-US')}).`);
    }
  }
}
