import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, S, R, Shadow } from '../../constants/theme';
import { getTodayLog, LogEntry } from '../../utils/storage';
import { calcNetEnergy } from '../../utils/calculations';

interface Tip {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  color: string;
}

function buildTips(log: LogEntry | null): Tip[] {
  const weather = log?.weather ?? 'Sunny';
  const net     = log ? calcNetEnergy(log.generation_kwh, log.consumption_kwh) : 0;
  const score   = log?.independence_score ?? 100;
  const hour    = new Date().getHours();
  const tips: Tip[] = [];

  if (weather === 'Sunny') {
    tips.push({ icon: 'sunny', title: 'Peak Solar Hours!', color: Colors.yellow,
      body: 'Run washing machine, water pump & iron between 10am–2pm for free solar power. ☀️' });
    tips.push({ icon: 'flash', title: 'Export Opportunity', color: Colors.green,
      body: "You may be exporting surplus to grid. Keep heavy appliances running during peak sun!" });
  } else if (weather === 'Partly Cloudy') {
    tips.push({ icon: 'partly-sunny', title: 'Moderate Solar Day', color: Colors.amber,
      body: "You'll get decent solar power today. Run medium-load appliances when sun peeks through. ⛅" });
  } else if (weather === 'Cloudy') {
    tips.push({ icon: 'cloud', title: 'Low Generation Day', color: Colors.textLo,
      body: 'Cloudy weather reduces solar output. Save heavy loads for a sunny day. ☁️' });
  } else {
    tips.push({ icon: 'rainy', title: 'Rainy Day', color: Colors.red,
      body: "Solar generation is very low. Minimize energy use and avoid heavy appliances. 🌧️" });
  }

  if (net < 0) {
    tips.push({ icon: 'battery-dead', title: 'Grid Dependency High', color: Colors.red,
      body: 'You used more than generated today. Reduce AC usage or shift loads to daytime.' });
  } else if (net > 0) {
    tips.push({ icon: 'trending-up', title: `+${net.toFixed(1)} kWh Surplus!`, color: Colors.green,
      body: `Great work! You generated more than you used — you may be feeding the grid. 🌱` });
  }

  if (hour >= 18) {
    tips.push({ icon: 'moon', title: 'Evening Mode', color: Colors.amber,
      body: 'Solar has stopped for today. Switch off non-essential loads to save on grid power. 🌙' });
  } else if (hour >= 6 && hour < 10) {
    tips.push({ icon: 'sunny-outline', title: 'Morning Tip', color: Colors.yellow,
      body: 'Start solar-intensive tasks soon! Panels hit peak efficiency between 10am–2pm.' });
  }

  if (score < 50) {
    tips.push({ icon: 'bulb', title: 'Improve Independence', color: Colors.amber,
      body: 'Score below 50. Shift more loads to daytime and reduce nighttime consumption.' });
  } else if (score >= 90) {
    tips.push({ icon: 'star', title: 'Excellent Score!', color: Colors.green,
      body: `Your independence score is ${score}/100 — nearly all energy from solar. 🌟` });
  }

  tips.push({ icon: 'leaf', title: 'Heat Water for Free', color: Colors.green,
    body: 'Heat water during peak solar hours (10am–2pm) to reduce electricity bills further. ♻️' });

  return tips.slice(0, 5);
}

export default function SuggestionsScreen() {
  const [log, setLog] = useState<LogEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();
  
  useFocusEffect(useCallback(() => { 
    setLoading(true);
    getTodayLog().then((data) => {
      setLog(data);
      setLoading(false);
    }); 
  }, []));

  const tips = buildTips(log);

  return (
    <View style={[s.safe, { paddingTop: Math.max(insets.top, 16) }]}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <Text style={s.title}>Tips & Insights</Text>
          <Text style={s.sub}>Personalised for today</Text>
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
            <ActivityIndicator size="large" color={Colors.yellow} />
            <Text style={{ color: Colors.textLo, marginTop: 10 }}>Loading Tips...</Text>
          </View>
        ) : (
          <>
        {/* Context banner */}
        <LinearGradient
          colors={['#1A1900', '#111115']}
          style={[s.contextBanner, { borderColor: `${Colors.yellow}33` }]}>
          <Ionicons name="information-circle" size={16} color={Colors.yellow} />
          <Text style={s.contextTxt}>
            {log
              ? `${log.weather} · ${log.generation_kwh} kWh generated · Score ${log.independence_score}/100`
              : 'Log today\'s data for personalised tips. Showing general tips.'}
          </Text>
        </LinearGradient>

        {/* Tip cards */}
        {tips.map((tip, i) => (
          <LinearGradient
            key={i}
            colors={[Colors.bgCardAlt, Colors.bgCard]}
            style={[s.tipCard, { borderLeftColor: tip.color }]}
          >
            <View style={[s.tipIcon, { backgroundColor: `${tip.color}18`, borderColor: `${tip.color}44` }]}>
              <Ionicons name={tip.icon} size={20} color={tip.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.tipTitle}>{tip.title}</Text>
              <Text style={s.tipBody}>{tip.body}</Text>
            </View>
          </LinearGradient>
        ))}

        <Text style={s.footer}>Tips update automatically based on your logged data.</Text>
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

  contextBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: S.sm,
    marginHorizontal: S.md, marginBottom: S.md, borderRadius: R.md,
    padding: S.sm + 4, borderWidth: 1,
  },
  contextTxt: { flex: 1, color: Colors.textLo, fontSize: 12, lineHeight: 18, fontWeight: '600' },

  tipCard: {
    flexDirection: 'row', gap: S.sm, alignItems: 'flex-start',
    marginHorizontal: S.md, marginBottom: S.sm, borderRadius: R.xl,
    borderWidth: 1, borderColor: Colors.border, borderLeftWidth: 4,
    padding: S.md,
  },
  tipIcon: {
    width: 44, height: 44, borderRadius: R.md,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0, borderWidth: 1,
  },
  tipTitle: { color: Colors.textHi, fontWeight: '800', fontSize: 14, marginBottom: 4 },
  tipBody:  { color: Colors.textLo, fontSize: 13, lineHeight: 19 },

  footer: { color: Colors.textLo, fontSize: 11, textAlign: 'center', marginTop: S.md, opacity: 0.5 },
});
