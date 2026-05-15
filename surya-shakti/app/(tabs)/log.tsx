import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, S, R, Gradients, Shadow } from '../../constants/theme';
import {
  calcNetEnergy, calcSavings, calcIndependenceScore, calcStatus,
  getWeatherGeneration, WeatherCondition, formatCurrency, formatKwh, getTodayDateString,
} from '../../utils/calculations';
import { saveLog, getLogs, LogEntry } from '../../utils/storage';

const WEATHERS: { emoji: string; value: WeatherCondition }[] = [
  { emoji: '☀️', value: 'Sunny' },
  { emoji: '⛅', value: 'Partly Cloudy' },
  { emoji: '☁️', value: 'Cloudy' },
  { emoji: '🌧️', value: 'Rainy' },
];

export default function LogScreen() {
  const [generation,  setGeneration]  = useState('');
  const [consumption, setConsumption] = useState('');
  const [rate,        setRate]        = useState('8');
  const [weather,     setWeather]     = useState<WeatherCondition>('Sunny');
  const [recentLogs,  setRecentLogs]  = useState<LogEntry[]>([]);
  const [saving,      setSaving]      = useState(false);
  const [loading,     setLoading]     = useState(true);
  const insets = useSafeAreaInsets();

  const loadLogs = useCallback(async () => {
    setLoading(true);
    const logs = await getLogs();
    setRecentLogs(logs.slice(0, 7));
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { loadLogs(); }, [loadLogs]));

  const handleSimulate = () => setGeneration(getWeatherGeneration(weather).toString());

  const handleSave = async () => {
    const gen = parseFloat(generation);
    const con = parseFloat(consumption);
    const r   = parseFloat(rate);
    if (isNaN(gen) || isNaN(con) || isNaN(r)) { Alert.alert('⚠️ Missing Data', 'Fill in all fields first.'); return; }
    if (gen < 0 || con < 0 || r <= 0) { Alert.alert('⚠️ Invalid Data', 'Values must be positive.'); return; }

    setSaving(true);
    try {
      const net = calcNetEnergy(gen, con);
      const entry: LogEntry = {
        date: getTodayDateString(), generation_kwh: gen, consumption_kwh: con,
        rate_per_unit: r, weather, savings: calcSavings(net, r),
        independence_score: calcIndependenceScore(gen, con), status: calcStatus(net),
      };
      await saveLog(entry);
      await loadLogs();
      Alert.alert('✅ Saved!', `Today's entry saved.\nSavings: ${formatCurrency(entry.savings)}`);
    } catch { Alert.alert('Error', 'Failed to save.'); }
    finally { setSaving(false); }
  };

  return (
    <View style={[s.safe, { paddingTop: Math.max(insets.top, 16) }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={s.header}>
            <Text style={s.title}>Energy Log</Text>
            <Text style={s.sub}>Record today's solar usage</Text>
          </View>

          {/* Weather */}
          <View style={s.card}>
            <Text style={s.fieldLabel}>WEATHER TODAY</Text>
            <View style={s.weatherRow}>
              {WEATHERS.map(w => {
                const on = weather === w.value;
                return (
                  <TouchableOpacity key={w.value} style={[s.weatherBtn, on && s.weatherBtnOn]}
                    onPress={() => setWeather(w.value)} activeOpacity={0.75}>
                    {on
                      ? <LinearGradient colors={Gradients.yellow} style={s.weatherGrad}>
                          <Text style={s.weatherEmoji}>{w.emoji}</Text>
                          <Text style={[s.weatherLbl, { color: '#000' }]}>{w.value}</Text>
                        </LinearGradient>
                      : <>
                          <Text style={s.weatherEmoji}>{w.emoji}</Text>
                          <Text style={s.weatherLbl}>{w.value}</Text>
                        </>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Inputs */}
          <View style={s.card}>
            <Text style={s.fieldLabel}>⚡ GENERATION (kWh)</Text>
            <View style={s.inputRow}>
              <TextInput style={[s.input, { flex: 1 }]} value={generation} onChangeText={setGeneration}
                placeholder="e.g. 8.5" placeholderTextColor={Colors.textLo}
                keyboardType="numeric" accessibilityLabel="Generation kWh input" />
              <TouchableOpacity style={s.simBtn} onPress={handleSimulate} activeOpacity={0.8}>
                <LinearGradient colors={Gradients.yellow} style={s.simBtnGrad}>
                  <Ionicons name="flash" size={14} color="#000" />
                  <Text style={s.simBtnTxt}>Simulate</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <Text style={[s.fieldLabel, { marginTop: S.md }]}>🏠 CONSUMPTION (kWh)</Text>
            <TextInput style={s.input} value={consumption} onChangeText={setConsumption}
              placeholder="e.g. 6.0" placeholderTextColor={Colors.textLo}
              keyboardType="numeric" accessibilityLabel="Consumption kWh input" />

            <Text style={[s.fieldLabel, { marginTop: S.md }]}>💰 RATE PER UNIT (₹)</Text>
            <TextInput style={s.input} value={rate} onChangeText={setRate}
              placeholder="e.g. 8" placeholderTextColor={Colors.textLo}
              keyboardType="numeric" accessibilityLabel="Rate per unit input" />

            <TouchableOpacity onPress={handleSave} disabled={saving} activeOpacity={0.85}>
              <LinearGradient colors={Gradients.yellow} style={[s.saveBtn, saving && { opacity: 0.6 }]}>
                <Ionicons name="checkmark-circle" size={20} color="#000" />
                <Text style={s.saveBtnTxt}>{saving ? 'Saving…' : 'Save Entry'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Recent Logs */}
          <View style={s.card}>
            <Text style={s.sectionTitle}>Last 7 Entries</Text>
            {loading ? (
              <ActivityIndicator size="small" color={Colors.yellow} style={{ paddingVertical: S.md }} />
            ) : recentLogs.length === 0 ? (
              <Text style={s.empty}>No entries yet — save your first log above!</Text>
            ) : (
              recentLogs.map((log, i) => (
                <View key={log._id || `${log.date}-${i}`} style={s.logRow}>
                  <View style={s.logLeft}>
                    <Text style={s.logDate}>{log.date}</Text>
                    <Text style={s.logWeather}>{log.weather}</Text>
                  </View>
                  <View style={s.logMid}>
                    <Text style={s.logGen}>↑ {formatKwh(log.generation_kwh)}</Text>
                    <Text style={s.logCon}>↓ {formatKwh(log.consumption_kwh)}</Text>
                  </View>
                  <View style={s.logRight}>
                    <Text style={s.logSavings}>{formatCurrency(log.savings)}</Text>
                    <View style={[s.logStatusDot, {
                      backgroundColor: log.status === 'Surplus' ? Colors.green : log.status === 'Deficit' ? Colors.red : Colors.textLo,
                    }]} />
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.bg },
  content: { paddingBottom: 36 },

  header: { paddingHorizontal: S.md, paddingTop: S.md + 4, paddingBottom: S.sm },
  title:  { fontSize: 26, fontWeight: '900', color: Colors.textHi, letterSpacing: -0.5 },
  sub:    { fontSize: 12, color: Colors.textLo, marginTop: 2, fontWeight: '600' },

  card: {
    backgroundColor: Colors.bgCard, borderRadius: R.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: S.md, marginHorizontal: S.md, marginBottom: S.md,
  },
  fieldLabel: { fontSize: 10, color: Colors.textLo, fontWeight: '800', letterSpacing: 0.8, marginBottom: S.sm },
  sectionTitle: { fontSize: 14, color: Colors.textMid, fontWeight: '700', marginBottom: S.sm },

  weatherRow: { flexDirection: 'row', gap: S.sm },
  weatherBtn: {
    flex: 1, alignItems: 'center', borderRadius: R.md, overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCardAlt,
    paddingVertical: S.sm, minHeight: 58,
  },
  weatherBtnOn: { borderColor: Colors.yellow },
  weatherGrad: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  weatherEmoji: { fontSize: 20 },
  weatherLbl: { fontSize: 8, color: Colors.textLo, fontWeight: '700', marginTop: 3, textAlign: 'center' },

  inputRow: { flexDirection: 'row', gap: S.sm, alignItems: 'stretch' },
  input: {
    backgroundColor: Colors.bgInput, borderRadius: R.md, borderWidth: 1, borderColor: Colors.border,
    color: Colors.textHi, fontSize: 16, fontWeight: '700',
    paddingHorizontal: S.md, paddingVertical: 13,
  },
  simBtn: { borderRadius: R.md, overflow: 'hidden' },
  simBtnGrad: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: S.md, paddingVertical: 13,
  },
  simBtnTxt: { color: '#000', fontWeight: '800', fontSize: 13 },

  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: R.md, paddingVertical: 15, marginTop: S.md, gap: 8,
  },
  saveBtnTxt: { color: '#000', fontWeight: '900', fontSize: 15, letterSpacing: 0.2 },

  empty: { color: Colors.textLo, fontSize: 13, textAlign: 'center', paddingVertical: S.md },

  logRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: S.sm + 2, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  logLeft:  { flex: 2 },
  logMid:   { flex: 2 },
  logRight: { flex: 1, alignItems: 'flex-end', gap: 6 },
  logDate:    { color: Colors.textMid, fontWeight: '700', fontSize: 12 },
  logWeather: { color: Colors.textLo,  fontSize: 11, marginTop: 2 },
  logGen:     { color: Colors.yellow,  fontWeight: '700', fontSize: 12 },
  logCon:     { color: Colors.amber,   fontWeight: '700', fontSize: 12, marginTop: 2 },
  logSavings: { color: Colors.green,   fontWeight: '900', fontSize: 13 },
  logStatusDot: { width: 8, height: 8, borderRadius: 4 },
});
