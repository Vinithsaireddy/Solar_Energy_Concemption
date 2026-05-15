import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, S, R } from '../constants/theme';

interface Props {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatBubble({ role, content }: Props) {
  const isUser = role === 'user';
  return (
    <View style={[styles.row, isUser ? styles.rowRight : styles.rowLeft]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarEmoji}>🤖</Text>
        </View>
      )}
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
        <Text style={[styles.text, isUser ? styles.userText : styles.botText]}>
          {content}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginVertical: S.xs + 1,
    paddingHorizontal: S.md,
    alignItems: 'flex-end',
  },
  rowRight: { justifyContent: 'flex-end' },
  rowLeft:  { justifyContent: 'flex-start' },
  avatar: {
    width: 34, height: 34, borderRadius: R.full,
    backgroundColor: Colors.bgCardAlt,
    borderWidth: 1.5, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
    marginRight: S.sm, marginBottom: 2,
  },
  avatarEmoji: { fontSize: 18 },
  bubble: {
    maxWidth: '76%',
    borderRadius: R.lg,
    paddingVertical: S.sm + 4,
    paddingHorizontal: S.md,
  },
  userBubble: {
    backgroundColor: Colors.yellow,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: Colors.bgCardAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: 4,
  },
  text:     { fontSize: 14, lineHeight: 21 },
  userText: { color: '#0A0A0A', fontWeight: '600' },
  botText:  { color: Colors.textMid },
});
