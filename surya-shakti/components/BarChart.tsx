import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { Colors } from '../constants/theme';
import { LogEntry } from '../utils/storage';

interface Props { logs: LogEntry[]; maxBars?: number; }

const BAR_W   = 12;
const BAR_GAP = 4;
const PAIR_W  = BAR_W * 2 + BAR_GAP + 10;
const H       = 130;
const LABEL_H = 18;
const PAD     = 8;

export default function BarChart({ logs, maxBars = 30 }: Props) {
  const data = [...logs].reverse().slice(0, maxBars);

  if (data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No data yet — log your first entry!</Text>
      </View>
    );
  }

  const maxVal = Math.max(...data.map(d => Math.max(d.generation_kwh, d.consumption_kwh)), 1);
  const chartW = data.length * PAIR_W + PAD * 2;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <Svg width={chartW} height={H + LABEL_H + 8}>

        {/* Guide lines as thin Rects (avoids Line component issues on some Android) */}
        {[0.25, 0.5, 0.75, 1].map(frac => {
          const y = Math.round(H - frac * H);
          return (
            <Rect key={frac} x={0} y={y} width={chartW} height={1}
              fill={Colors.border} opacity={0.5} />
          );
        })}

        {data.map((entry, i) => {
          const genH = Math.max(3, (entry.generation_kwh / maxVal) * H);
          const conH = Math.max(3, (entry.consumption_kwh / maxVal) * H);
          const x    = i * PAIR_W + PAD;
          const day  = entry.date.slice(5); // MM-DD

          return (
            <React.Fragment key={entry._id || `${entry.date}-${i}`}>
              {/* Generation bar (Yellow) */}
              <Rect
                x={x} y={H - genH}
                width={BAR_W} height={genH}
                rx={4} fill={Colors.yellow}
              />
              {/* Consumption bar (Amber) */}
              <Rect
                x={x + BAR_W + BAR_GAP} y={H - conH}
                width={BAR_W} height={conH}
                rx={4} fill={Colors.amber}
              />
              {/* Date label */}
              <SvgText
                x={x + BAR_W} y={H + 14}
                fontSize={8} fill={Colors.textLo}
                textAnchor="middle"
              >
                {day}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  empty:     { alignItems: 'center', paddingVertical: 32 },
  emptyText: { color: Colors.textLo, fontSize: 13 },
});
