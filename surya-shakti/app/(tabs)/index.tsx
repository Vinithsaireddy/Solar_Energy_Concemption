import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import CircularProgress from '../../components/CircularProgress';
import EnergyCard from '../../components/EnergyCard';
import { Colors, S, R, Shadow, Gradients } from '../../constants/theme';
import { getLastNDaysLogs, LogEntry } from '../../utils/storage';
import {
  calcNetEnergy, calcStatus, formatCurrency, formatKwh,
} from '../../utils/calculations';

export default function DashboardScreen() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();

  const load = useCallback(async () => {
    const fetchedLogs = await getLastNDaysLogs(30);
    setLogs(fetchedLogs);
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const hasData = logs.length > 0;

  // ── Overall Net Analytics ──
  const totalGen = logs.reduce((sum, l) => sum + l.generation_kwh, 0);
  const totalCon = logs.reduce((sum, l) => sum + l.consumption_kwh, 0);
  const totalNet = calcNetEnergy(totalGen, totalCon);
  const overallStatus = calcStatus(totalNet);
  const isSurplus = overallStatus === 'Surplus';
  const overallScore = Math.min(100, Math.round((totalGen / Math.max(totalCon, 0.1)) * 100));
  const totalSavings = logs.reduce((sum, l) => sum + l.savings, 0);

  // ── Weather-Based Analytics ──
  const weatherGroups = {
    Sunny: logs.filter(l => l.weather === 'Sunny'),
    Cloudy: logs.filter(l => l.weather === 'Cloudy' || l.weather === 'Partly Cloudy'),
    Rainy: logs.filter(l => l.weather === 'Rainy'),
  };

  const WeatherSection = ({ title, emoji, groupLogs }: { title: string; emoji: string; groupLogs: LogEntry[] }) => {
    if (groupLogs.length === 0) {
      return (
        <View style={s.weatherCard}>
          <View style={s.weatherHeader}>
            <Text style={s.weatherEmoji}>{emoji}</Text>
            <Text style={s.weatherTitle}>{title}</Text>
          </View>
          <Text style={s.noWeatherTxt}>No data available for this weather condition</Text>
        </View>
      );
    }
    const wGen = groupLogs.reduce((s, l) => s + l.generation_kwh, 0) / groupLogs.length;
    const wCon = groupLogs.reduce((s, l) => s + l.consumption_kwh, 0) / groupLogs.length;
    return (
      <View style={s.weatherCard}>
        <View style={s.weatherHeader}>
          <Text style={s.weatherEmoji}>{emoji}</Text>
          <Text style={s.weatherTitle}>{title}</Text>
          <View style={{ flex: 1 }} />
          <Text style={s.weatherCount}>{groupLogs.length} days</Text>
        </View>
        <View style={s.wStatsRow}>
          <View style={s.wStat}>
            <Text style={s.wStatLbl}>Avg Gen</Text>
            <Text style={[s.wStatVal, { color: Colors.yellow }]}>{formatKwh(wGen)}</Text>
          </View>
          <View style={s.wStatDiv} />
          <View style={s.wStat}>
            <Text style={s.wStatLbl}>Avg Con</Text>
            <Text style={[s.wStatVal, { color: Colors.amber }]}>{formatKwh(wCon)}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[s.safe, { paddingTop: Math.max(insets.top, 16) }]}>
      <ScrollView
        contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.yellow} />}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
            <ActivityIndicator size="large" color={Colors.yellow} />
            <Text style={{ color: Colors.textLo, marginTop: 10 }}>Loading Dashboard...</Text>
          </View>
        ) : (
          <>
            {/* ── Header ── */}
            <View style={s.header}>
              <View>
                <Text style={s.appName}>Surya-Shakti</Text>
                <Text style={s.appSub}>Solar Energy Dashboard</Text>
              </View>
              {hasData && (
                <LinearGradient
                  colors={isSurplus ? Gradients.greenGlow : (overallStatus === 'Deficit' ? Gradients.redGlow : ['#555', '#333'])}
                  style={s.statusPill}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                >
                  <Text style={s.statusPillText}>
                    {isSurplus ? '⚡ Net Exporter' : overallStatus === 'Deficit' ? '⚠ Net Importer' : '⚡ Balanced'}
                  </Text>
                </LinearGradient>
              )}
            </View>

            {/* ── Empty State Banner ── */}
            {!hasData && (
              <View style={{ backgroundColor: `${Colors.amber}15`, borderRadius: R.md, padding: S.md, marginHorizontal: S.md, marginBottom: S.md, borderWidth: 1, borderColor: `${Colors.amber}30`, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="information-circle" size={24} color={Colors.amber} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: Colors.amber, fontWeight: '700', fontSize: 13, marginBottom: 2 }}>No Data Available</Text>
                  <Text style={{ color: Colors.textLo, fontSize: 12 }}>Start tracking logs in the Log tab to view your analytics.</Text>
                </View>
              </View>
            )}

            <Text style={s.sectionTitle}>Net Energy Section</Text>

            {/* ── Circular progress card (Overall) ── */}
            <LinearGradient colors={Gradients.card} style={[s.circleCard, Shadow.card]}>
              <CircularProgress percentage={overallScore} size={190} strokeWidth={16} />
              {/* Insert empty hint inside circle if no data */}
              {!hasData && (
                <View style={{ position: 'absolute', top: 90, alignItems: 'center' }}>
                  <Text style={{ color: Colors.textLo, fontSize: 10, fontWeight: '700', opacity: 0.8 }}>NO LOGS YET</Text>
                </View>
              )}
              <View style={s.legendRow}>
                <View style={s.legendItem}>
                  <View style={[s.dot, { backgroundColor: Colors.yellow }]} />
                  <Text style={s.legendTxt}>Total Solar</Text>
                </View>
                <View style={s.legendSep} />
                <View style={s.legendItem}>
                  <View style={[s.dot, { backgroundColor: Colors.border }]} />
                  <Text style={s.legendTxt}>Total Grid</Text>
                </View>
              </View>
            </LinearGradient>

            {/* ── Stat cards (Overall) ── */}
            <View style={s.cardRow}>
              <EnergyCard icon="flash"      label="Total Gen"    value={formatKwh(totalGen)} iconColor={Colors.yellow} gradient={['#1A1900', '#111115']} />
              <EnergyCard icon="home"       label="Total Con"     value={formatKwh(totalCon)} iconColor={Colors.amber}  gradient={['#1A1000', '#111115']} />
            </View>
            <View style={s.cardRow}>
              <EnergyCard icon="cash"       label="Total Saved"  value={formatCurrency(totalSavings)} iconColor={Colors.green}  gradient={['#001A0A', '#111115']} />
              <EnergyCard icon="leaf"       label="Avg Score" value={`${overallScore}/100`}          iconColor={Colors.yellow} gradient={['#1A1900', '#111115']} />
            </View>

            {/* ── Net Energy ── */}
            <LinearGradient
              colors={totalNet >= 0 ? ['#001A0A', '#111115'] : ['#1A0000', '#111115']}
              style={[s.netCard, Shadow.card]}
            >
              <View style={[s.netIconWrap, { backgroundColor: totalNet >= 0 ? Colors.greenDim : Colors.redDim }]}>
                <Ionicons name={totalNet >= 0 ? 'trending-up' : 'trending-down'} size={22} color={totalNet >= 0 ? Colors.green : Colors.red} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.netLabel}>Total Net Energy</Text>
                <Text style={[s.netValue, { color: totalNet >= 0 ? Colors.green : Colors.red }]}>
                  {totalNet >= 0 ? '+' : ''}{formatKwh(totalNet)}
                </Text>
              </View>
              <View style={[s.statusTag, { backgroundColor: isSurplus ? Colors.greenDim : Colors.redDim }]}>
                <Text style={[s.statusTagText, { color: isSurplus ? Colors.green : Colors.red }]}>{overallStatus}</Text>
              </View>
            </LinearGradient>

            <View style={s.divider} />
            <Text style={s.sectionTitle}>Weather-Based Energy Section</Text>
            
            <WeatherSection title="Sunny" emoji="☀️" groupLogs={weatherGroups.Sunny} />
            <WeatherSection title="Cloudy" emoji="☁️" groupLogs={weatherGroups.Cloudy} />
            <WeatherSection title="Rainy" emoji="🌧️" groupLogs={weatherGroups.Rainy} />

            <Text style={s.hint}>Pull to refresh • Analytics based on last 30 days</Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.bg },
  content: { paddingBottom: 36 },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: S.md, paddingTop: S.md + 4, paddingBottom: S.sm,
  },
  appName: { fontSize: 24, fontWeight: '900', color: Colors.yellow, letterSpacing: -0.5 },
  appSub:  { fontSize: 12, color: Colors.textLo, marginTop: 2, fontWeight: '600' },
  statusPill: {
    borderRadius: R.full, paddingHorizontal: 14, paddingVertical: 7,
  },
  statusPillText: { fontSize: 11, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },

  sectionTitle: { color: Colors.textMid, fontWeight: '800', fontSize: 14, marginHorizontal: S.md, marginTop: S.md, marginBottom: S.sm, letterSpacing: 0.3 },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: S.md, marginTop: S.lg, marginBottom: S.sm },

  circleCard: {
    alignItems: 'center', paddingVertical: S.xl,
    marginHorizontal: S.md, borderRadius: R.xl,
    borderWidth: 1, borderColor: Colors.border, marginBottom: S.md,
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginTop: S.md, gap: 12 },
  legendSep: { width: 1, height: 16, backgroundColor: Colors.border },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot:  { width: 9, height: 9, borderRadius: 5 },
  legendTxt: { color: Colors.textLo, fontSize: 12, fontWeight: '600' },

  cardRow: { flexDirection: 'row', paddingHorizontal: S.md - S.xs, marginBottom: S.xs },

  netCard: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: S.md, borderRadius: R.xl,
    borderWidth: 1, borderColor: Colors.border, padding: S.md, gap: S.sm, marginTop: S.sm
  },
  netIconWrap: {
    width: 46, height: 46, borderRadius: R.full,
    alignItems: 'center', justifyContent: 'center',
  },
  netLabel: { fontSize: 11, color: Colors.textLo, fontWeight: '700', letterSpacing: 0.5 },
  netValue: { fontSize: 20, fontWeight: '900', marginTop: 2, letterSpacing: -0.5 },
  statusTag: { borderRadius: R.full, paddingHorizontal: 12, paddingVertical: 5 },
  statusTagText: { fontSize: 11, fontWeight: '800' },

  weatherCard: {
    backgroundColor: Colors.bgCard, marginHorizontal: S.md, borderRadius: R.lg,
    borderWidth: 1, borderColor: Colors.border, padding: S.md, marginBottom: S.sm,
  },
  weatherHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: S.md },
  weatherEmoji: { fontSize: 18 },
  weatherTitle: { color: Colors.textHi, fontSize: 15, fontWeight: '800' },
  weatherCount: { color: Colors.textLo, fontSize: 12, fontWeight: '600', backgroundColor: Colors.bgCardAlt, paddingHorizontal: 8, paddingVertical: 4, borderRadius: R.sm, overflow: 'hidden' },
  noWeatherTxt: { color: Colors.textLo, fontSize: 13, fontStyle: 'italic' },
  
  wStatsRow: { flexDirection: 'row', alignItems: 'center' },
  wStat: { flex: 1 },
  wStatLbl: { color: Colors.textLo, fontSize: 11, fontWeight: '700', marginBottom: 2, letterSpacing: 0.5 },
  wStatVal: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  wStatDiv: { width: 1, height: 30, backgroundColor: Colors.border, marginHorizontal: S.md },

  hint: { color: Colors.textLo, textAlign: 'center', fontSize: 11, marginTop: S.lg, opacity: 0.5 },
});
