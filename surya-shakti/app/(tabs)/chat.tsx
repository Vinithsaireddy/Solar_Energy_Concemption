import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Animated, Easing, ActivityIndicator
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import ChatBubble from '../../components/ChatBubble';
import { Colors, S, R, Gradients, Shadow } from '../../constants/theme';
import { getTodayLog, getLastNDaysLogs, LogEntry, getChatHistory, saveChatMessage } from '../../utils/storage';
import { sendGroqMessage, buildSuryaMitraSystemPrompt, ChatMessage } from '../../utils/groqApi';
import { formatCurrency, formatKwh } from '../../utils/calculations';

interface Message { id: string; role: 'user' | 'assistant'; content: string }

// ── Animated typing dots ────────────────────────────────────────────────────
function TypingIndicator() {
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  useEffect(() => {
    const anims = dots.map((d, i) =>
      Animated.loop(Animated.sequence([
        Animated.delay(i * 180),
        Animated.timing(d, { toValue: 1, duration: 280, easing: Easing.ease, useNativeDriver: true }),
        Animated.timing(d, { toValue: 0, duration: 280, easing: Easing.ease, useNativeDriver: true }),
        Animated.delay(540 - i * 180),
      ]))
    );
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, []);

  return (
    <View style={t.row}>
      <View style={t.avatar}><Text style={t.emoji}>🤖</Text></View>
      <View style={t.bubble}>
        {dots.map((d, i) => (
          <Animated.View key={i} style={[t.dot, {
            opacity: d,
            transform: [{ translateY: d.interpolate({ inputRange: [0,1], outputRange: [0,-5] }) }],
          }]} />
        ))}
      </View>
    </View>
  );
}
const t = StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: S.md, marginVertical: S.xs },
  avatar: { width: 34, height: 34, borderRadius: R.full, backgroundColor: Colors.bgCardAlt, borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', marginRight: S.sm },
  emoji:  { fontSize: 18 },
  bubble: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.bgCardAlt, borderWidth: 1, borderColor: Colors.border, borderRadius: R.lg, borderBottomLeftRadius: 4, paddingVertical: 13, paddingHorizontal: 16, gap: 5 },
  dot:    { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.textLo },
});

// ── Quick actions ──────────────────────────────────────────────────────────
const QUICK = [
  { id: 'summary',  label: "📊 Today's Summary",   icon: 'bar-chart-outline' as const },
  { id: 'tomorrow', label: "💡 Tomorrow's Plan",    icon: 'bulb-outline'      as const },
  { id: 'improve',  label: '📈 How to Improve?',   icon: 'trending-up-outline' as const },
];

export default function ChatScreen() {
  const [messages,    setMessages]    = useState<Message[]>([]);
  const [input,       setInput]       = useState('');
  const [isTyping,    setIsTyping]    = useState(false);
  const [todayLog,    setTodayLog]    = useState<LogEntry | null>(null);
  const [recentLogs,  setRecentLogs]  = useState<LogEntry[]>([]);
  const [loading,     setLoading]     = useState(true);
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    Promise.all([
      getTodayLog(),
      getLastNDaysLogs(30),
      getChatHistory()
    ]).then(([today, recent, history]) => {
      setTodayLog(today);
      setRecentLogs(recent);
      if (history && history.length > 0) {
        setMessages(history.map(m => ({ id: m._id || Date.now().toString() + Math.random(), role: m.role as 'user' | 'assistant', content: m.content })));
      }
      setLoading(false);
      scrollDown();
    });
  }, []));

  const scrollDown = () => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

  const buildCtx = () => {
    const totalSaved30 = recentLogs.reduce((s, l) => s + l.savings, 0);
    const avgDailyGen  = recentLogs.length > 0
      ? parseFloat((recentLogs.reduce((s, l) => s + l.generation_kwh, 0) / recentLogs.length).toFixed(1)) : 0;
    const bestDay   = recentLogs.length > 0 ? Math.max(...recentLogs.map(l => l.generation_kwh)) : 0;
    const exportDays = recentLogs.filter(l => l.status === 'Surplus').length;
    
    // Build a string for the last 7 days of logs to give exact historical context
    const last7 = recentLogs.slice(0, 7).map(l => `${l.date} | Gen: ${l.generation_kwh}kWh | Con: ${l.consumption_kwh}kWh | ${l.weather}`).join('\n');

    return {
      generation: todayLog?.generation_kwh ?? 0, consumption: todayLog?.consumption_kwh ?? 0,
      savings: todayLog?.savings ?? 0, weather: todayLog?.weather ?? 'Unknown',
      independenceScore: todayLog?.independence_score ?? 0, rate: todayLog?.rate_per_unit ?? 8,
      totalSaved30, avgDailyGen, bestDay, exportDays, historicalLogsStr: last7 || 'No recent data available.'
    };
  };

  const sendMsg = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: trimmed };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput('');
    setIsTyping(true);
    scrollDown();
    
    // Save user message to backend
    await saveChatMessage({ role: 'user', content: trimmed });

    try {
      const ctx = buildCtx();
      const sys = buildSuryaMitraSystemPrompt(ctx);
      const history: ChatMessage[] = next.map(m => ({ role: m.role, content: m.content }));
      const reply = await sendGroqMessage(history, sys);
      
      const asstMsg: Message = { id: (Date.now()+1).toString(), role: 'assistant', content: reply };
      setMessages(prev => [...prev, asstMsg]);
      
      // Save assistant message to backend
      await saveChatMessage({ role: 'assistant', content: reply });
      
    } catch {
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'assistant',
        content: '⚠️ Could not connect. Please check your internet and try again.' }]);
    } finally {
      setIsTyping(false);
      scrollDown();
    }
  };

  const handleQuick = (id: string) => {
    const ctx = buildCtx();
    const map: Record<string, string> = {
      summary:  `Give me a friendly summary of today's solar data. Generation: ${formatKwh(ctx.generation)}, Consumption: ${formatKwh(ctx.consumption)}, Savings: ${formatCurrency(ctx.savings)}, Score: ${ctx.independenceScore}/100, Weather: ${ctx.weather}.`,
      tomorrow: `Based on today's ${ctx.weather} weather and my usage, what should I plan for tomorrow to maximize solar savings?`,
      improve:  `My avg daily generation is ${formatKwh(ctx.avgDailyGen)} and I've had ${ctx.exportDays} surplus days in 30 days. How can I improve my score of ${ctx.independenceScore}/100?`,
    };
    sendMsg(map[id] ?? '');
  };

  const showWelcome = messages.length === 0;

  return (
    <View style={[s.safe, { paddingTop: Math.max(insets.top, 16) }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={80}>

        {/* Header */}
        <LinearGradient colors={['#111115', '#08080A']} style={s.header}>
          <View style={s.botAvatar}>
            <Text style={s.botEmoji}>🤖</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.headerTitle}>Surya Mitra</Text>
            <Text style={s.headerSub}>AI Solar Assistant · Powered by Groq</Text>
          </View>
          <View style={s.onlinePill}>
            <View style={s.onlineDot} />
            <Text style={s.onlineTxt}>Online</Text>
          </View>
        </LinearGradient>

        {/* Messages */}
        <ScrollView ref={scrollRef} style={s.msgArea} contentContainerStyle={s.msgContent}
          keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>

          {showWelcome && (
            <View style={s.welcome}>
              <LinearGradient colors={['#1A1900', '#111115']} style={s.welcomeCard}>
                <Text style={s.welcomeEmoji}>🌞</Text>
                <Text style={s.welcomeTitle}>Namaste!</Text>
                <Text style={s.welcomeBody}>
                  I'm Surya Mitra, your personal solar assistant. Ask me anything about your energy usage, or tap a quick action below.
                </Text>

                {!todayLog && (
                  <View style={s.noDataBanner}>
                    <Ionicons name="information-circle-outline" size={13} color={Colors.amber} />
                    <Text style={s.noDataTxt}>Log today's data for personalised answers!</Text>
                  </View>
                )}
              </LinearGradient>

              {/* Quick action buttons */}
              {QUICK.map(q => (
                <TouchableOpacity key={q.id} onPress={() => handleQuick(q.id)} activeOpacity={0.8} style={s.quickWrap}>
                  <LinearGradient colors={Gradients.yellow} style={s.quickBtn}>
                    <Ionicons name={q.icon} size={18} color="#000" />
                    <Text style={s.quickTxt}>{q.label}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {messages.map(m => <ChatBubble key={m.id} role={m.role} content={m.content} />)}
          {isTyping && <TypingIndicator />}
        </ScrollView>

        {/* Input bar */}
        <LinearGradient colors={['#111115', '#08080A']} style={s.inputBar}>
          <TextInput
            style={s.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask Surya Mitra anything…"
            placeholderTextColor={Colors.textLo}
            multiline
            maxLength={500}
            accessibilityLabel="Chat message input"
          />
          <TouchableOpacity
            onPress={() => sendMsg(input)}
            disabled={!input.trim() || isTyping}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={input.trim() && !isTyping ? Gradients.yellow : ['#222', '#222']}
              style={s.sendBtn}
            >
              <Ionicons name="send" size={18} color={input.trim() && !isTyping ? '#000' : Colors.textLo} />
            </LinearGradient>
          </TouchableOpacity>
        </LinearGradient>

      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.bg },

  header:  {
    flexDirection: 'row', alignItems: 'center', gap: S.sm,
    paddingHorizontal: S.md, paddingVertical: S.sm + 4,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  botAvatar: {
    width: 44, height: 44, borderRadius: R.full,
    backgroundColor: Colors.yellowDim, borderWidth: 2, borderColor: Colors.yellow,
    alignItems: 'center', justifyContent: 'center',
  },
  botEmoji:    { fontSize: 24 },
  headerTitle: { fontSize: 15, fontWeight: '800', color: Colors.textHi },
  headerSub:   { fontSize: 10, color: Colors.textLo, marginTop: 1, fontWeight: '600' },
  onlinePill:  { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: `${Colors.green}22`, borderRadius: R.full, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: `${Colors.green}44` },
  onlineDot:   { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.green },
  onlineTxt:   { fontSize: 10, color: Colors.green, fontWeight: '700' },

  msgArea:    { flex: 1 },
  msgContent: { paddingVertical: S.md },

  welcome: { padding: S.md, gap: S.sm },
  welcomeCard: {
    borderRadius: R.xl, borderWidth: 1, borderColor: Colors.border,
    padding: S.lg, alignItems: 'center', marginBottom: S.sm,
  },
  welcomeEmoji: { fontSize: 52, marginBottom: S.sm },
  welcomeTitle: { fontSize: 22, fontWeight: '900', color: Colors.textHi, marginBottom: 8 },
  welcomeBody:  { color: Colors.textLo, fontSize: 13, textAlign: 'center', lineHeight: 20, fontWeight: '500' },
  noDataBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: `${Colors.amber}15`, borderRadius: R.sm, padding: S.sm,
    marginTop: S.sm, borderWidth: 1, borderColor: `${Colors.amber}33`,
  },
  noDataTxt: { color: Colors.amber, fontSize: 11, fontWeight: '700' },

  quickWrap: { borderRadius: R.md, overflow: 'hidden', ...Shadow.yellow },
  quickBtn:  { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: S.md, borderRadius: R.md },
  quickTxt:  { color: '#000', fontWeight: '800', fontSize: 14 },

  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: S.sm,
    paddingHorizontal: S.md, paddingVertical: S.sm + 2,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  input: {
    flex: 1, backgroundColor: Colors.bgInput, borderRadius: R.lg,
    borderWidth: 1, borderColor: Colors.border, color: Colors.textHi,
    fontSize: 14, paddingHorizontal: S.md, paddingVertical: S.sm + 4, maxHeight: 100,
  },
  sendBtn: {
    width: 46, height: 46, borderRadius: R.full,
    alignItems: 'center', justifyContent: 'center',
  },
});
