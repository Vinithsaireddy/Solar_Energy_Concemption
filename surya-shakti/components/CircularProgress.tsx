import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '../constants/theme';

interface Props {
  percentage: number;
  size?: number;
  strokeWidth?: number;
}

export default function CircularProgress({ percentage, size = 180, strokeWidth = 14 }: Props) {
  const r       = (size - strokeWidth) / 2;
  const circum  = 2 * Math.PI * r;
  const center  = size / 2;
  const clamped = Math.min(100, Math.max(0, Math.round(percentage)));
  const offset  = circum - (clamped / 100) * circum;

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        {/* Track */}
        <Circle
          cx={center} cy={center} r={r}
          stroke={Colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc — solid yellow, rotated via transform string */}
        <Circle
          cx={center} cy={center} r={r}
          stroke={Colors.yellow}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circum.toFixed(1)} ${circum.toFixed(1)}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90, ${center}, ${center})`}
        />
      </Svg>

      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text style={styles.pct}>{clamped}%</Text>
        <Text style={styles.sub}>Solar Share</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  pct:    { fontSize: 34, fontWeight: '900', color: Colors.yellow, letterSpacing: -1 },
  sub:    { fontSize: 11, fontWeight: '600', color: Colors.textLo, marginTop: 2, letterSpacing: 0.5 },
});
