import { WeatherCondition } from './calculations';

export interface LogEntry {
  _id?: string;
  date: string;
  generation_kwh: number;
  consumption_kwh: number;
  rate_per_unit: number;
  weather: WeatherCondition;
  savings: number;
  independence_score: number;
  status: 'Surplus' | 'Deficit' | 'Balanced';
}

export interface ChatMessageData {
  _id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:5000/api';

export async function saveLog(entry: LogEntry): Promise<void> {
  try {
    const response = await fetch(`${API_URL}/logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(entry),
    });
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
  } catch (e) {
    console.error('saveLog error', e);
    throw e;
  }
}

export async function updateTodayWeather(weather: WeatherCondition): Promise<void> {
  try {
    const today = new Date().toISOString().split('T')[0];
    const response = await fetch(`${API_URL}/logs/weather`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, weather }),
    });
    
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
  } catch (e) {
    console.error('updateTodayWeather error', e);
  }
}

export async function getLogs(): Promise<LogEntry[]> {
  try {
    const response = await fetch(`${API_URL}/logs`);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    return await response.json();
  } catch (e) {
    console.error('getLogs error', e);
    return [];
  }
}

export async function getTodayLog(): Promise<LogEntry | null> {
  try {
    const response = await fetch(`${API_URL}/logs/today`);
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    return await response.json();
  } catch (e) {
    console.error('getTodayLog error', e);
    return null;
  }
}

export async function getLastNDaysLogs(n: number): Promise<LogEntry[]> {
  try {
    const response = await fetch(`${API_URL}/logs/last/${n}`);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    return await response.json();
  } catch (e) {
    console.error('getLastNDaysLogs error', e);
    return [];
  }
}

export async function clearAllLogs(): Promise<void> {
  console.warn('clearAllLogs is disabled in production with MongoDB.');
}

export async function getChatHistory(): Promise<ChatMessageData[]> {
  try {
    const response = await fetch(`${API_URL}/chat`);
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
  } catch (e) {
    console.error('getChatHistory error', e);
    return [];
  }
}

export async function saveChatMessage(message: ChatMessageData): Promise<void> {
  try {
    await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
  } catch (e) {
    console.error('saveChatMessage error', e);
  }
}
