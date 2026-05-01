import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

const { width, height } = Dimensions.get('window');
const GAME_DURATION = 20;

export default function TapGame({ onFinish, onClose }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [targets, setTargets] = useState([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef(null);
  const spawnRef = useRef(null);

  const startGame = () => {
    setStarted(true);
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setTargets([]);
    setFinished(false);
  };

  useEffect(() => {
    if (!started) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          clearInterval(spawnRef.current);
          setFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const spawn = () => {
      const id = Date.now();
      const x = Math.random() * (width - 120) + 20;
      const y = Math.random() * (height * 0.45) + 100;
      const emoji = ['🐾', '⭐', '🎾', '🦴', '🐟', '💕'][Math.floor(Math.random() * 6)];
      setTargets(prev => [...prev, { id, x, y, emoji }]);
      setTimeout(() => setTargets(prev => prev.filter(t => t.id !== id)), 1500);
    };

    spawnRef.current = setInterval(spawn, 700);
    return () => { clearInterval(timerRef.current); clearInterval(spawnRef.current); };
  }, [started]);

  const tapTarget = (id) => {
    setTargets(prev => prev.filter(t => t.id !== id));
    setScore(s => s + 1);
  };

  const coins = Math.max(5, Math.round(score * 3));

  if (!started) {
    return (
      <View style={styles.center}>
        <Text style={styles.gameTitle}>🐾 Attrape-tout!</Text>
        <Text style={styles.gameDesc}>Tapez sur les icônes qui apparaissent{'\n'}avant qu'elles disparaissent!</Text>
        <Text style={styles.gameDuration}>⏱ {GAME_DURATION} secondes</Text>
        <TouchableOpacity style={styles.startBtn} onPress={startGame}>
          <Text style={styles.startText}>▶ Jouer</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Text style={styles.closeText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (finished) {
    return (
      <View style={styles.center}>
        <Text style={styles.resultTitle}>🎉 Résultat!</Text>
        <Text style={styles.resultScore}>{score}</Text>
        <Text style={styles.resultLabel}>icônes capturées</Text>
        <View style={styles.rewardBox}>
          <Text style={styles.rewardText}>🪙 {coins} pièces gagnées!</Text>
        </View>
        <TouchableOpacity style={styles.startBtn} onPress={() => onFinish(coins)}>
          <Text style={styles.startText}>Réclamer</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.startBtn2} onPress={startGame}>
          <Text style={styles.startText2}>Rejouer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.gameArea}>
      <View style={styles.hud}>
        <Text style={styles.hudScore}>⭐ {score}</Text>
        <View style={[styles.timerBar, { width: '60%' }]}>
          <View style={[styles.timerFill, { width: `${(timeLeft / GAME_DURATION) * 100}%`, backgroundColor: timeLeft < 5 ? COLORS.danger : COLORS.primary }]} />
        </View>
        <Text style={styles.hudTime}>⏱ {timeLeft}s</Text>
      </View>
      {targets.map(target => (
        <TouchableOpacity
          key={target.id}
          style={[styles.target, { left: target.x, top: target.y }]}
          onPress={() => tapTarget(target.id)}
          activeOpacity={0.6}
        >
          <Text style={styles.targetEmoji}>{target.emoji}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: SIZES.lg },
  gameTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  gameDesc: { fontSize: 15, color: COLORS.textLight, textAlign: 'center', lineHeight: 22 },
  gameDuration: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  startBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusFull, paddingVertical: 14, paddingHorizontal: 40 },
  startText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  startBtn2: { backgroundColor: '#FFF', borderRadius: SIZES.radiusFull, paddingVertical: 12, paddingHorizontal: 32, borderWidth: 2, borderColor: COLORS.primary },
  startText2: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  closeBtn: { padding: 10 },
  closeText: { color: COLORS.textLight, fontSize: 14 },
  gameArea: { flex: 1, backgroundColor: '#FFF5F8', position: 'relative' },
  hud: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SIZES.md, backgroundColor: '#FFF', gap: 10 },
  hudScore: { fontSize: 18, fontWeight: '800', color: COLORS.text, width: 60 },
  timerBar: { height: 10, backgroundColor: '#EEE', borderRadius: 5, overflow: 'hidden' },
  timerFill: { height: '100%', borderRadius: 5 },
  hudTime: { fontSize: 16, fontWeight: '700', color: COLORS.text, width: 55, textAlign: 'right' },
  target: { position: 'absolute', width: 60, height: 60, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,107,157,0.15)', borderRadius: 30, borderWidth: 2, borderColor: COLORS.primary },
  targetEmoji: { fontSize: 28 },
  resultTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  resultScore: { fontSize: 72, fontWeight: '900', color: COLORS.primary },
  resultLabel: { fontSize: 16, color: COLORS.textLight },
  rewardBox: { backgroundColor: '#FFF9E6', borderRadius: SIZES.radius, padding: SIZES.md, alignItems: 'center' },
  rewardText: { fontSize: 20, fontWeight: '800', color: '#B8860B' },
});
