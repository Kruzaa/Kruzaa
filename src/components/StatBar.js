import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

export default function StatBar({ label, emoji, value, color, compact }) {
  const pct = Math.max(0, Math.min(100, value));
  const barColor = pct < 25 ? COLORS.danger : pct < 50 ? COLORS.warning : color;

  if (compact) {
    return (
      <View style={styles.compactRow}>
        <Text style={styles.compactEmoji}>{emoji}</Text>
        <View style={styles.compactTrack}>
          <View style={[styles.compactFill, { width: `${pct}%`, backgroundColor: barColor }]} />
        </View>
        <Text style={[styles.compactVal, { color: barColor }]}>{Math.round(pct)}</Text>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Text style={styles.emoji}>{emoji}</Text>
      <View style={styles.info}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          <Text style={[styles.value, { color: barColor }]}>{Math.round(pct)}%</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct}%`, backgroundColor: barColor }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
  emoji: { fontSize: 20, width: 28 },
  info: { flex: 1 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  value: { fontSize: 13, fontWeight: '700' },
  track: { height: 8, backgroundColor: '#EEE', borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },

  compactRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 2 },
  compactEmoji: { fontSize: 14, width: 22 },
  compactTrack: { flex: 1, height: 6, backgroundColor: '#EEE', borderRadius: 3, overflow: 'hidden', marginHorizontal: 4 },
  compactFill: { height: '100%', borderRadius: 3 },
  compactVal: { fontSize: 11, fontWeight: '700', width: 24, textAlign: 'right' },
});
