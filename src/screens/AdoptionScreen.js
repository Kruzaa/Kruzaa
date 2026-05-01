import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Animated, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { BREEDS, PERSONALITIES } from '../data/pets';
import { useGame } from '../context/GameContext';

const STEPS = ['Type', 'Race', 'Personnalité', 'Nom'];

export default function AdoptionScreen({ navigation }) {
  const { dispatch } = useGame();
  const [step, setStep] = useState(0);
  const [petType, setPetType] = useState(null);
  const [breed, setBreed] = useState(null);
  const [personality, setPersonality] = useState(null);
  const [name, setName] = useState('');
  const slideAnim = useRef(new Animated.Value(0)).current;

  const animateStep = () => {
    Animated.sequence([
      Animated.timing(slideAnim, { toValue: 40, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();
  };

  const nextStep = () => {
    animateStep();
    setStep(s => s + 1);
  };

  const handleFinish = () => {
    if (!name.trim()) { Alert.alert('Oups!', 'Donne un nom à ton animal!'); return; }
    const pet = {
      type: petType,
      breed,
      personality,
      name: name.trim(),
      level: 1,
      xp: 0,
      bond: 0,
      lastTick: Date.now(),
      stats: { hunger: 70, happiness: 70, energy: 80, cleanliness: 80 },
    };
    dispatch({ type: 'START_GAME', payload: { pet, player: { coins: 100 } } });
    dispatch({ type: 'UPDATE_LOGIN', payload: { date: new Date().toDateString(), streak: 1, claimed: false } });
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  const breeds = petType ? BREEDS[petType] : [];

  return (
    <LinearGradient colors={['#FF6B9D', '#C471ED']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Adopter un animal</Text>
        <View style={styles.stepsRow}>
          {STEPS.map((s, i) => (
            <View key={i} style={styles.stepItem}>
              <View style={[styles.stepDot, i <= step && styles.stepDotActive]}>
                <Text style={[styles.stepNum, i <= step && styles.stepNumActive]}>{i + 1}</Text>
              </View>
              {i < STEPS.length - 1 && <View style={[styles.stepLine, i < step && styles.stepLineActive]} />}
            </View>
          ))}
        </View>
      </View>

      <Animated.View style={[styles.card, { transform: [{ translateY: slideAnim }] }]}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {step === 0 && (
            <View>
              <Text style={styles.stepTitle}>Quel animal voulez-vous?</Text>
              <View style={styles.typeRow}>
                {[{ id: 'dog', name: 'Chien', emoji: '🐕', desc: 'Fidèle & Joueur' }, { id: 'cat', name: 'Chat', emoji: '🐱', desc: 'Indépendant & Élégant' }].map(t => (
                  <TouchableOpacity key={t.id} style={[styles.typeCard, petType === t.id && styles.selected]} onPress={() => setPetType(t.id)}>
                    <Text style={styles.typeEmoji}>{t.emoji}</Text>
                    <Text style={styles.typeName}>{t.name}</Text>
                    <Text style={styles.typeDesc}>{t.desc}</Text>
                    {petType === t.id && <Text style={styles.checkmark}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity style={[styles.nextBtn, !petType && styles.disabled]} onPress={petType ? nextStep : null}>
                <Text style={styles.nextText}>Suivant →</Text>
              </TouchableOpacity>
            </View>
          )}

          {step === 1 && (
            <View>
              <Text style={styles.stepTitle}>Choisissez une race</Text>
              <View style={styles.breedGrid}>
                {breeds.map(b => (
                  <TouchableOpacity key={b.id} style={[styles.breedCard, breed?.id === b.id && styles.selected]} onPress={() => setBreed(b)}>
                    <Text style={styles.breedEmoji}>{b.emoji}</Text>
                    <Text style={styles.breedName}>{b.name}</Text>
                    <Text style={styles.breedTrait}>{b.trait}</Text>
                    {breed?.id === b.id && <Text style={styles.checkmark}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity style={[styles.nextBtn, !breed && styles.disabled]} onPress={breed ? nextStep : null}>
                <Text style={styles.nextText}>Suivant →</Text>
              </TouchableOpacity>
            </View>
          )}

          {step === 2 && (
            <View>
              <Text style={styles.stepTitle}>Quelle personnalité?</Text>
              {PERSONALITIES.map(p => (
                <TouchableOpacity key={p.id} style={[styles.personalityCard, personality?.id === p.id && { borderColor: p.color, borderWidth: 2 }]} onPress={() => setPersonality(p)}>
                  <View style={[styles.personalityIcon, { backgroundColor: `${p.color}30` }]}>
                    <Text style={{ fontSize: 28 }}>{p.emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.personalityName}>{p.name}</Text>
                    <Text style={styles.personalityDesc}>{p.description}</Text>
                  </View>
                  {personality?.id === p.id && <Text style={[styles.checkmark, { color: p.color }]}>✓</Text>}
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={[styles.nextBtn, !personality && styles.disabled]} onPress={personality ? nextStep : null}>
                <Text style={styles.nextText}>Suivant →</Text>
              </TouchableOpacity>
            </View>
          )}

          {step === 3 && (
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.stepTitle}>Donnez-lui un nom!</Text>
              <Text style={{ fontSize: 60, marginVertical: 16 }}>{breed?.emoji}</Text>
              <TextInput
                style={styles.nameInput}
                placeholder="Nom de votre animal..."
                placeholderTextColor={COLORS.textLight}
                value={name}
                onChangeText={setName}
                maxLength={20}
                autoFocus
              />
              <View style={styles.summaryBox}>
                <Text style={styles.summaryTitle}>Résumé</Text>
                <Text style={styles.summaryLine}>🐾 Type: {petType === 'dog' ? 'Chien' : 'Chat'}</Text>
                <Text style={styles.summaryLine}>🎨 Race: {breed?.name}</Text>
                <Text style={styles.summaryLine}>{personality?.emoji} Personnalité: {personality?.name}</Text>
              </View>
              <TouchableOpacity style={[styles.nextBtn, { backgroundColor: COLORS.accent }, !name.trim() && styles.disabled]} onPress={handleFinish}>
                <Text style={styles.nextText}>🐾 Adopter!</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 50, paddingBottom: SIZES.md, paddingHorizontal: SIZES.lg, alignItems: 'center' },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: '800', marginBottom: 16 },
  stepsRow: { flexDirection: 'row', alignItems: 'center' },
  stepItem: { flexDirection: 'row', alignItems: 'center' },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  stepDotActive: { backgroundColor: '#FFF' },
  stepNum: { color: 'rgba(255,255,255,0.7)', fontWeight: '700', fontSize: 13 },
  stepNumActive: { color: COLORS.primary },
  stepLine: { width: 24, height: 2, backgroundColor: 'rgba(255,255,255,0.3)', marginHorizontal: 2 },
  stepLineActive: { backgroundColor: '#FFF' },
  card: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: SIZES.lg },
  stepTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginBottom: SIZES.md },
  typeRow: { flexDirection: 'row', gap: 12, justifyContent: 'center', marginBottom: SIZES.lg },
  typeCard: { flex: 1, backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, alignItems: 'center', borderWidth: 2, borderColor: COLORS.border, ...SHADOWS.small },
  typeEmoji: { fontSize: 48, marginBottom: 6 },
  typeName: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  typeDesc: { fontSize: 12, color: COLORS.textLight, textAlign: 'center' },
  breedGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: SIZES.md },
  breedCard: { width: '45%', backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, alignItems: 'center', borderWidth: 2, borderColor: COLORS.border, ...SHADOWS.small },
  breedEmoji: { fontSize: 36, marginBottom: 4 },
  breedName: { fontSize: 13, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  breedTrait: { fontSize: 11, color: COLORS.textLight, textAlign: 'center', marginTop: 2 },
  personalityCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, marginBottom: 10, borderWidth: 2, borderColor: COLORS.border, gap: 12, ...SHADOWS.small },
  personalityIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  personalityName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  personalityDesc: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  nameInput: { width: '80%', borderWidth: 2, borderColor: COLORS.border, borderRadius: SIZES.radius, padding: 14, fontSize: 18, textAlign: 'center', color: COLORS.text, marginBottom: 16 },
  summaryBox: { backgroundColor: '#FFF5F8', borderRadius: SIZES.radius, padding: SIZES.md, width: '100%', marginBottom: SIZES.md, gap: 4 },
  summaryTitle: { fontWeight: '800', color: COLORS.text, marginBottom: 4, fontSize: 14 },
  summaryLine: { fontSize: 14, color: COLORS.text },
  nextBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusFull, paddingVertical: 14, paddingHorizontal: 40, alignSelf: 'center', marginTop: SIZES.sm },
  nextText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  selected: { borderColor: COLORS.primary, borderWidth: 2 },
  disabled: { opacity: 0.5 },
  checkmark: { position: 'absolute', top: 6, right: 6, fontSize: 14, color: COLORS.primary, fontWeight: '800' },
});
