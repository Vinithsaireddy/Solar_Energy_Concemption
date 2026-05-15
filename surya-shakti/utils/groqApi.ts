export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

export async function sendGroqMessage(
  messages: ChatMessage[],
  systemPrompt: string
): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ API key not found');

  const payload = {
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages,
    ],
    max_tokens: 300,
    temperature: 0.7,
  };

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? 'Sorry, I could not get a response.';
}

export function buildSuryaMitraSystemPrompt(context: {
  generation: number;
  consumption: number;
  savings: number;
  weather: string;
  independenceScore: number;
  rate: number;
  totalSaved30: number;
  avgDailyGen: number;
  bestDay: number;
  exportDays: number;
  historicalLogsStr: string;
}): string {
  return `You are Surya Mitra 🌞, a friendly solar energy assistant for Indian rural households.

User's Data Today:
- Generation: ${context.generation} kWh
- Consumption: ${context.consumption} kWh
- Net Savings: ₹${context.savings}
- Weather: ${context.weather}
- Independence Score: ${context.independenceScore}/100
- Electricity Rate: ₹${context.rate}/unit

Last 30 Days Summary:
- Total Saved: ₹${context.totalSaved30}
- Avg Daily Generation: ${context.avgDailyGen} kWh
- Best Day: ${context.bestDay} kWh
- Export Days (surplus): ${context.exportDays}

Past 7 Days History (date | gen | con | weather):
${context.historicalLogsStr}

Rules:
- Always reply in clear, simple English only — no Hindi, no Hinglish
- Use ₹ for all currency
- Give practical, actionable advice
- Keep responses short and friendly (2–4 lines max)
- Use emojis occasionally to feel warm and approachable`;
}
