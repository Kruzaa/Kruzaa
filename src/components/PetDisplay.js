import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { getEvolutionStage } from '../data/pets';
import { SHOP_ITEMS } from '../data/items';

const MOODS = [
  { min: 80, emoji: '😄', label: 'Aux anges', color: COLORS.success },
  { min: 60, emoji: '😊', label: 'Content', color: COLORS.accent },
  { min: 40, emoji: '😐', label: 'Neutre', color: COLORS.warning },
  { min: 20, emoji: '😢', label: 'Triste', color: COLORS.danger },
  { min: 0, emoji: '😭', label: 'Désespéré', color: '#8B0000' },
];

const getMood = (stats) => {
  const avg = (stats.hunger + stats.happiness + stats.energy + stats.cleanliness) / 4;
  return MOODS.find(m => avg >= m.min) || MOODS[MOODS.length - 1];
};

export default function PetDisplay({ pet, equippedAccessory, onTap }) {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const stage = getEvolutionStage(pet.level);
  const mood = getMood(pet.stats);
  const accessory = equippedAccessory ? SHOP_ITEMS.find(i => i.id === equippedAccessory) : null;

  useEffect(() => {
    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -8, duration: 600, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    );
    bounce.start();
    return () => bounce.stop();
  }, []);

  const handleTap = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.3, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    const wiggle = Animated.sequence([
      Animated.timing(rotateAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
      Animated.timing(rotateAnim, { toValue: -1, duration: 80, useNativeDriver: true }),
      Animated.timing(rotateAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
    ]);
    wiggle.start();
    onTap?.();
  };

  const rotate = rotateAnim.interpolate({ inputRange: [-1, 1], outputRange: ['-10deg', '10deg'] });

  const petSize = 80 * stage.sizeMultiplier;

  return (
    <View style={styles.container}>
      <View style={styles.stageTag}>
        <Text style={styles.stageEmoji}>{stage.emoji}</Text>
        <Text style={styles.stageName}>{stage.name}</Text>
      </View>

      <TouchableOpacity onPress={handleTap} activeOpacity={0.9}>
        <Animated.View style={[styles.petWrapper, { transform: [{ translateY: bounceAnim }, { scale: scaleAnim }, { rotate }] }]}>
          <View style={[styles.petCircle, { width: petSize * 1.6, height: petSize * 1.6, backgroundColor: `${pet.breed.color}30` }]}>
            <Text style={{ fontSize: petSize }}>{pet.breed.emoji}</Text>
            {accessory && (
              <View style={styles.accessoryBadge}>
                <Text style={{ fontSize: 20 }}>{accessory.emoji}</Text>
              </View>
            )}
          </View>
        </Animated.View>
      </TouchableOpacity>

      <View style={[styles.moodBadge, { backgroundColor: mood.color }]}>
        <Text style={styles.moodEmoji}>{mood.emoji}</Text>
        <Text style={styles.moodLabel}>{mood.label}</Text>
      </View>

      <View style={styles.nameRow}>
        <Text style={styles.petName}>{pet.name}</Text>
        <Text style={styles.petLevel}>Niv. {pet.level}</Text>
      </View>

      <View style={styles.bondRow}>
        <Text style={styles.bondLabel}>💖 Lien</Text>
        <View style={styles.bondTrack}>
          <View style={[styles.bondFill, { width: `${pet.bond}%` }]} />
        </View>
        <Text style={styles.bondVal}>{Math.round(pet.bond)}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: SIZES.md },
  stageTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.border, paddingHorizontal: 12, paddingVertical: 4, borderRadius: SIZES.radiusFull, marginBottom: 8 },
  stageEmoji: { fontSize: 14, marginRight: 4 },
  stageName: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  petWrapper: { alignItems: 'center', justifyContent: 'center' },
  petCircle: { borderRadius: 999, alignItems: 'center', justifyContent: 'center', ...SHADOWS.medium },
  accessoryBadge: { position: 'absolute', top: -8, right: -8 },
  moodBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 5, borderRadius: SIZES.radiusFull, marginTop: 10 },
  moodEmoji: { fontSize: 16, marginRight: 5 },
  moodLabel: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  nameRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 10 },
  petName: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  petLevel: { fontSize: 14, fontWeight: '600', color: COLORS.primary, backgroundColor: COLORS.border, paddingHorizontal: 8, paddingVertical: 2, borderRadius: SIZES.radiusFull },
  bondRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, width: '80%', gap: 8 },
  bondLabel: { fontSize: 12, color: COLORS.primary, fontWeight: '600', width: 55 },
  bondTrack: { flex: 1, height: 6, backgroundColor: '#FFD6E7', borderRadius: 3, overflow: 'hidden' },
  bondFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  bondVal: { fontSize: 11, fontWeight: '700', color: COLORS.primary, width: 32 },
});
