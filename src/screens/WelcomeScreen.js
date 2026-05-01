import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function WelcomeScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -12, duration: 1200, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <LinearGradient colors={['#FF6B9D', '#FF8E53', '#FFD93D']} style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <Animated.Text style={[styles.petEmojis, { transform: [{ translateY: floatAnim }] }]}>
          🐕  🐱
        </Animated.Text>

        <Text style={styles.title}>PetLife</Text>
        <Text style={styles.subtitle}>Votre compagnon virtuel vous attend</Text>

        <View style={styles.features}>
          {[
            { emoji: '💕', text: 'Adoptez et élevez votre animal' },
            { emoji: '🎮', text: 'Mini-jeux et récompenses' },
            { emoji: '🌟', text: 'Évolution et personnalisation' },
            { emoji: '🏆', text: 'Quêtes et défis quotidiens' },
          ].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureEmoji}>{f.emoji}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.startBtn}
          onPress={() => navigation.navigate('Adoption')}
          activeOpacity={0.85}
        >
          <Text style={styles.startText}>Commencer l'aventure</Text>
          <Text style={styles.startArrow}>→</Text>
        </TouchableOpacity>
      </Animated.View>

      <Text style={styles.footer}>PetLife v1.0 • Fait avec ❤️</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', paddingHorizontal: SIZES.lg, width: '100%' },
  petEmojis: { fontSize: 72, marginBottom: SIZES.md, letterSpacing: 8 },
  title: { fontSize: 52, fontWeight: '900', color: '#FFF', letterSpacing: -1, textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.9)', marginBottom: SIZES.xl, fontWeight: '500' },
  features: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: SIZES.radiusLg, padding: SIZES.md, width: '100%', marginBottom: SIZES.xl, gap: 10 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureEmoji: { fontSize: 22, width: 30 },
  featureText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  startBtn: { backgroundColor: '#FFF', borderRadius: SIZES.radiusFull, paddingVertical: 16, paddingHorizontal: 40, flexDirection: 'row', alignItems: 'center', gap: 8, ...SHADOWS.large },
  startText: { fontSize: 17, fontWeight: '800', color: COLORS.primary },
  startArrow: { fontSize: 18, color: COLORS.primary, fontWeight: '800' },
  footer: { position: 'absolute', bottom: 20, color: 'rgba(255,255,255,0.7)', fontSize: 12 },
});
