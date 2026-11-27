import { getJwtSecret } from '../auth/jwt-secret';
import {Module} from '@nestjs/common';
import {FinancialController} from './financial.controller';
import {FinancialService} from './financial.service';
import {JwtModule} from '@nestjs/jwt';
import {JwtAuthGuard} from '../auth/jwt-auth.guard';
@Module({imports:[JwtModule.register({secret:getJwtSecret()})],controllers:[FinancialController],providers:[FinancialService,JwtAuthGuard]})
export class FinancialModule{}
