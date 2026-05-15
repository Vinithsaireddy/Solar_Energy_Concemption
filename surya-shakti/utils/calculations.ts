export type WeatherCondition = 'Sunny' | 'Partly Cloudy' | 'Cloudy' | 'Rainy';

export const WEATHER_GEN_MAP: Record<WeatherCondition, number> = {
  Sunny: 8.5,
  'Partly Cloudy': 5.5,
  Cloudy: 2.5,
  Rainy: 0.8,
};

export function getWeatherGeneration(weather: WeatherCondition): number {
  return WEATHER_GEN_MAP[weather] ?? 5;
}

export function calcNetEnergy(gen: number, con: number): number {
  return parseFloat((gen - con).toFixed(2));
}

export function calcSavings(net: number, rate: number): number {
  return net > 0 ? parseFloat((net * rate).toFixed(2)) : 0;
}

export function calcIndependenceScore(gen: number, con: number): number {
  if (con === 0) return 100;
  return Math.min(100, Math.round((gen / con) * 100));
}

export type EnergyStatus = 'Surplus' | 'Deficit' | 'Balanced';

export function calcStatus(net: number): EnergyStatus {
  if (net > 0.05) return 'Surplus';
  if (net < -0.05) return 'Deficit';
  return 'Balanced';
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

export function formatKwh(kwh: number): string {
  return `${kwh.toFixed(1)} kWh`;
}

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}
