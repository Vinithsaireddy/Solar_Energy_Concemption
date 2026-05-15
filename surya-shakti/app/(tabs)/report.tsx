import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import BarChart from '../../components/BarChart';
import { Colors, S, R, Gradients, Shadow } from '../../constants/theme';
import { getLastNDaysLogs, LogEntry } from '../../utils/storage';
import { formatCurrency, formatKwh } from '../../utils/calculations';

interface SummaryCard { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; color: string; grad: [string,string] }

export default function ReportScreen() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();
  
  useFocusEffect(useCallback(() => { 
    setLoading(true);
    getLastNDaysLogs(30).then((data) => {
      setLogs(data);
      setLoading(false);
    }); 
  }, []));

  const totalSaved = logs.reduce((s, l) => s + l.savings, 0);
  const bestDay    = logs.length > 0 ? Math.max(...logs.map(l => l.generation_kwh)) : 0;
  const avgGen     = logs.length > 0 ? parseFloat((logs.reduce((s, l) => s + l.generation_kwh, 0) / logs.length).toFixed(1)) : 0;
  const exportDays = logs.filter(l => l.status === 'Surplus').length;

  const cards: SummaryCard[] = [
    { icon: 'cash',         label: 'Total Saved',   value: formatCurrency(totalSaved), color: Colors.green,  grad: ['#001A0A', '#111115'] },
    { icon: 'trophy',       label: 'Best Day',       value: formatKwh(bestDay),         color: Colors.yellow, grad: ['#1A1900', '#111115'] },
    { icon: 'bar-chart',    label: 'Avg Daily Gen',  value: formatKwh(avgGen),           color: Colors.amber,  grad: ['#1A1000', '#111115'] },
    { icon: 'cloud-upload', label: 'Export Days',    value: `${exportDays} days`,        color: Colors.green,  grad: ['#001A0A', '#111115'] },
  ];

  return (
    <View style={[s.safe, { paddingTop: Math.max(insets.top, 16) }]}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <Text style={s.title}>Monthly Report</Text>
          <Text style={s.sub}>Last 30 days overview</Text>
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
            <ActivityIndicator size="large" color={Colors.yellow} />
            <Text style={{ color: Colors.textLo, marginTop: 10 }}>Loading Reports...</Text>
          </View>
        ) : (
          <>
        {/* Chart card */}
        <LinearGradient colors={Gradients.card} style={[s.chartCard, Shadow.card]}>
          <View style={s.chartHead}>
            <Text style={s.chartTitle}>Generation vs Consumption</Text>
            <View style={s.legend}>
              <View style={s.legendItem}><View style={[s.dot, { backgroundColor: Colors.yellow }]} /><Text style={s.legendTxt}>Gen</Text></View>
              <View style={s.legendItem}><View style={[s.dot, { backgroundColor: Colors.amber }]}  /><Text style={s.legendTxt}>Con</Text></View>
            </View>
          </View>
          <BarChart logs={logs} maxBars={30} />
        </LinearGradient>

        {/* Main Report Card */}
        <Text style={s.sectionTitle}>Monthly Summary</Text>
        <LinearGradient colors={Gradients.card} style={[s.mainReportCard, Shadow.card]}>
          <View style={s.reportGrid}>
            {cards.map((c, index) => {
              const isEmpty = logs.length === 0;
              return (
                <View key={c.label} style={[
                  s.reportSection, 
                  index % 2 === 0 ? s.borderRight : null, 
                  index < 2 ? s.borderBottom : null
                ]}>
                  <View style={[s.iconRing, { borderColor: `${c.color}44`, backgroundColor: isEmpty ? `${Colors.textLo}15` : Colors.bgCard }]}>
                    <Ionicons name={c.icon} size={20} color={isEmpty ? Colors.textLo : c.color} />
                  </View>
                  <Text style={s.summaryLabel}>{c.label}</Text>
                  {isEmpty ? (
                    <Text style={s.emptySectionTxt}>No Data</Text>
                  ) : (
                    <Text style={[s.summaryValue, { color: c.color }]}>{c.value}</Text>
                  )}
                </View>
              );
            })}
          </View>
        </LinearGradient>

        {/* Empty state hint */}
        {logs.length === 0 && (
          <View style={s.emptyHintBanner}>
            <Ionicons name="information-circle-outline" size={18} color={Colors.amber} />
            <Text style={s.emptyHintTxt}>Head to the Log tab to start recording your solar energy data.</Text>
          </View>
        )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.bg },
  content: { paddingBottom: 36 },

  header: { paddingHorizontal: S.md, paddingTop: S.md + 4, paddingBottom: S.sm },
  title:  { fontSize: 26, fontWeight: '900', color: Colors.textHi, letterSpacing: -0.5 },
  sub:    { fontSize: 12, color: Colors.textLo, marginTop: 2, fontWeight: '600' },

  chartCard: {
    marginHorizontal: S.md, borderRadius: R.xl, borderWidth: 1, borderColor: Colors.border,
    padding: S.md, marginBottom: S.lg,
  },
  chartHead: { marginBottom: S.sm },
  chartTitle: { color: Colors.textMid, fontWeight: '700', fontSize: 14, marginBottom: 6 },
  legend: { flexDirection: 'row', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  legendTxt: { color: Colors.textLo, fontSize: 11, fontWeight: '600' },

  sectionTitle: { color: Colors.textMid, fontWeight: '700', fontSize: 13, marginHorizontal: S.md, marginBottom: S.sm, letterSpacing: 0.3 },

  mainReportCard: {
    marginHorizontal: S.md, borderRadius: R.xl, borderWidth: 1, borderColor: Colors.border,
    overflow: 'hidden', marginBottom: S.md,
  },
  reportGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  reportSection: {
    width: '50%', padding: S.lg, alignItems: 'center', justifyContent: 'center',
  },
  borderRight: { borderRightWidth: 1, borderRightColor: Colors.border },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: Colors.border },

  iconRing: {
    width: 46, height: 46, borderRadius: R.full, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center', marginBottom: S.md,
  },
  summaryLabel: { fontSize: 11, color: Colors.textLo, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' },
  summaryValue: { fontSize: 19, fontWeight: '900', letterSpacing: -0.3, textAlign: 'center' },
  emptySectionTxt: { fontSize: 14, color: Colors.textLo, fontStyle: 'italic', fontWeight: '600' },

  emptyHintBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: S.md,
    backgroundColor: `${Colors.amber}15`, borderRadius: R.md, padding: S.md,
    borderWidth: 1, borderColor: `${Colors.amber}33`, marginBottom: S.lg,
  },
  emptyHintTxt: { color: Colors.amber, fontSize: 12, fontWeight: '600', flex: 1 },
});
