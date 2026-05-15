import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, S, R, Shadow } from '../constants/theme';

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  iconColor?: string;
  gradient?: [string, string];
  style?: object;
}

export default function EnergyCard({
  icon,
  label,
  value,
  iconColor = Colors.yellow,
  gradient = ['#18181D', '#111115'],
  style,
}: Props) {
  return (
    <LinearGradient colors={gradient} style={[styles.card, style]}>
      <View style={[styles.iconRing, { borderColor: `${iconColor}44` }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: iconColor }]}>{value}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: S.xs,
    borderRadius: R.lg,
    padding: S.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  iconRing: {
    width: 44,
    height: 44,
    borderRadius: R.full,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: S.sm,
    backgroundColor: Colors.bgCard,
  },
  label: {
    fontSize: 10,
    color: Colors.textLo,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 5,
    textAlign: 'center',
  },
  value: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
});
