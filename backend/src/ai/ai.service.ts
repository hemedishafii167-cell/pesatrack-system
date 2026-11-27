import { Injectable, ServiceUnavailableException, BadGatewayException } from '@nestjs/common';
import { AiChatDto } from './dto/chat.dto';

@Injectable()
export class AiService {
  status() {
    return {
      configured: Boolean(process.env.AI_PROVIDER_API_KEY),
      provider: process.env.AI_PROVIDER_NAME || 'OpenAI-compatible',
      model: process.env.AI_MODEL || null,
      capabilities: ['financial_conversation'],
      note: 'Financial account data access and agent actions are not enabled in this foundation phase.',
    };
  }

  async chat(userId: string, body: AiChatDto) {
    if (!process.env.AI_PROVIDER_API_KEY) {
      throw new ServiceUnavailableException('AI provider is not configured. Set AI_PROVIDER_API_KEY on the backend.');
    }
    const endpoint = process.env.AI_PROVIDER_BASE_URL || 'https://api.openai.com/v1/chat/completions';
    let parsed: URL;
    try { parsed = new URL(endpoint); } catch { throw new ServiceUnavailableException('AI_PROVIDER_BASE_URL must be a valid URL.'); }
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      throw new ServiceUnavailableException('AI provider endpoint must use HTTPS.');
    }
    const system = body.language === 'sw'
      ? 'Wewe ni PesaTrack AI, msaidizi wa elimu na mipango ya fedha binafsi kwa Tanzania. Jibu kwa Kiswahili rahisi na cha heshima. Kwa sasa huna ufikiaji wa akaunti, miamala, madeni au salio la mtumiaji; usidai umeona data hizo wala kubuni kiasi chochote. Uliza mtumiaji akupe takwimu anazotaka kuchambuliwa. Toa maelezo na mapendekezo ya jumla, eleza dhana zako, na usifanye miamala au kudai umefanya kitendo chochote. Usitoe ahadi za faida za uwekezaji.'
      : 'You are PesaTrack AI, a personal finance education and planning assistant for Tanzania. Be clear, respectful, and practical. You currently have no access to the user’s accounts, transactions, debts, or balances; never claim to have seen that data or invent amounts. Ask the user to provide figures they want analyzed. Explain assumptions, offer general educational guidance, and never execute transactions or claim an action was completed. Do not promise investment returns.';
    const messages = body.messages.map((m) => ({ role: m.role, content: m.content.trim() }));
    if (messages.some((m) => !m.content)) throw new ServiceUnavailableException('Chat messages cannot be empty.');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.AI_PROVIDER_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: process.env.AI_MODEL || 'gpt-4o-mini', messages: [{ role: 'system', content: system }, ...messages], temperature: 0.3, max_tokens: 900 }),
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error(`AI provider returned HTTP ${response.status}`);
      const data: any = await response.json();
      const reply = data?.choices?.[0]?.message?.content;
      if (typeof reply !== 'string' || !reply.trim()) throw new Error('AI provider returned an empty response.');
      return { reply: reply.trim(), provider: process.env.AI_PROVIDER_NAME || 'OpenAI-compatible', model: data?.model || process.env.AI_MODEL || 'gpt-4o-mini', conversationMode: 'stateless' };
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      throw new BadGatewayException('Could not obtain a response from the AI provider. Check backend provider settings and connectivity.');
    }
  }
}
