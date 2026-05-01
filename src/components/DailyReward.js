import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { DAILY_REWARDS } from '../data/quests';

export default function DailyReward({ visible, streak, onClaim, onClose }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 80, friction: 8 }).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [visible]);

  const currentDay = ((streak - 1) % 7) + 1;
  const currentReward = DAILY_REWARDS[(currentDay - 1) % DAILY_REWARDS.length];

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.title}>🎁 Récompense du Jour!</Text>
          <Text style={styles.streak}>🔥 Série de {streak} jour{streak > 1 ? 's' : ''}</Text>

          <View style={styles.daysRow}>
            {DAILY_REWARDS.map((reward, i) => {
              const dayNum = i + 1;
              const isPast = dayNum < currentDay;
              const isCurrent = dayNum === currentDay;
              return (
                <View key={i} style={[styles.dayBox, isPast && styles.dayPast, isCurrent && styles.dayCurrent]}>
                  <Text style={styles.dayEmoji}>{reward.emoji}</Text>
                  <Text style={[styles.dayCoins, isCurrent && { color: '#FFF' }]}>{reward.coins}</Text>
                  <Text style={[styles.dayNum, isCurrent && { color: '#FFF' }]}>J{dayNum}</Text>
                  {isPast && <Text style={styles.checkmark}>✓</Text>}
                </View>
              );
            })}
          </View>

          <View style={styles.rewardBox}>
            <Text style={styles.rewardEmoji}>{currentReward.emoji}</Text>
            <Text style={styles.rewardText}>{currentReward.coins} pièces</Text>
            {currentReward.bonus && (
              <Text style={styles.bonusText}>+ Bonus spécial!</Text>
            )}
          </View>

          <TouchableOpacity style={styles.claimBtn} onPress={onClaim}>
            <Text style={styles.claimText}>Réclamer</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>Plus tard</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#FFF', borderRadius: SIZES.radiusLg, padding: SIZES.lg, width: '88%', alignItems: 'center', ...SHADOWS.large },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  streak: { fontSize: 15, color: '#FF4500', fontWeight: '700', marginBottom: SIZES.md },
  daysRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: SIZES.md },
  dayBox: { width: 44, alignItems: 'center', padding: 6, borderRadius: 10, backgroundColor: '#F5F5F5', borderWidth: 2, borderColor: 'transparent' },
  dayPast: { backgroundColor: '#E0F7E9', borderColor: COLORS.accent },
  dayCurrent: { backgroundColor: COLORS.primary, borderColor: COLORS.primaryDark },
  dayEmoji: { fontSize: 16 },
  dayCoins: { fontSize: 10, fontWeight: '700', color: COLORS.text },
  dayNum: { fontSize: 9, color: COLORS.textLight },
  checkmark: { position: 'absolute', top: 2, right: 3, fontSize: 10, color: COLORS.accent, fontWeight: '800' },
  rewardBox: { backgroundColor: '#FFF9E6', borderRadius: SIZES.radius, padding: SIZES.md, alignItems: 'center', width: '100%', marginBottom: SIZES.md },
  rewardEmoji: { fontSize: 40, marginBottom: 6 },
  rewardText: { fontSize: 20, fontWeight: '800', color: COLORS.secondary },
  bonusText: { fontSize: 13, color: COLORS.primary, fontWeight: '600', marginTop: 4 },
  claimBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusFull, paddingVertical: 14, paddingHorizontal: 40, marginBottom: 8 },
  claimText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  closeBtn: { padding: 8 },
  closeText: { color: COLORS.textLight, fontSize: 13 },
});
