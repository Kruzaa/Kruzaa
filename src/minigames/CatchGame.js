import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, PanResponder } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

const { width } = Dimensions.get('window');
const GAME_AREA_HEIGHT = 400;
const BASKET_WIDTH = 80;
const ITEM_SIZE = 40;
const GAME_DURATION = 30;

const FALLING_ITEMS = [
  { emoji: '🦴', points: 1, speed: 1 },
  { emoji: '🐟', points: 2, speed: 1.3 },
  { emoji: '⭐', points: 3, speed: 1.6 },
  { emoji: '💎', points: 5, speed: 2 },
  { emoji: '💩', points: -2, speed: 1.2, bad: true },
];

export default function CatchGame({ onFinish, onClose }) {
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [basketX, setBasketX] = useState((width - BASKET_WIDTH) / 2);
  const [items, setItems] = useState([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef(null);
  const spawnRef = useRef(null);
  const fallRef = useRef(null);
  const basketRef = useRef(basketX);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);

  basketRef.current = basketX;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gs) => {
      const newX = Math.max(0, Math.min(width - BASKET_WIDTH, gs.moveX - BASKET_WIDTH / 2));
      setBasketX(newX);
    },
  });

  const startGame = () => {
    setStarted(true);
    setScore(0);
    setLives(3);
    setTimeLeft(GAME_DURATION);
    setItems([]);
    setFinished(false);
    scoreRef.current = 0;
    livesRef.current = 3;
  };

  useEffect(() => {
    if (!started) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          end();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    spawnRef.current = setInterval(() => {
      const template = FALLING_ITEMS[Math.floor(Math.random() * FALLING_ITEMS.length)];
      setItems(prev => [...prev, { ...template, id: Date.now(), x: Math.random() * (width - ITEM_SIZE), y: -ITEM_SIZE }]);
    }, 1000);

    fallRef.current = setInterval(() => {
      setItems(prev => {
        const bx = basketRef.current;
        return prev
          .map(item => ({ ...item, y: item.y + 4 * item.speed }))
          .filter(item => {
            if (item.y > GAME_AREA_HEIGHT - 60 && item.y < GAME_AREA_HEIGHT - 30) {
              const caught = item.x + ITEM_SIZE > bx && item.x < bx + BASKET_WIDTH;
              if (caught) {
                if (item.bad) {
                  livesRef.current = Math.max(0, livesRef.current - 1);
                  setLives(livesRef.current);
                  if (livesRef.current <= 0) { end(); return false; }
                } else {
                  scoreRef.current += item.points;
                  setScore(scoreRef.current);
                }
                return false;
              }
            }
            if (item.y > GAME_AREA_HEIGHT) {
              if (!item.bad) {
                livesRef.current = Math.max(0, livesRef.current - 1);
                setLives(livesRef.current);
                if (livesRef.current <= 0) { end(); return false; }
              }
              return false;
            }
            return true;
          });
      });
    }, 33);

    return () => { clearInterval(timerRef.current); clearInterval(spawnRef.current); clearInterval(fallRef.current); };
  }, [started]);

  const end = () => {
    clearInterval(timerRef.current);
    clearInterval(spawnRef.current);
    clearInterval(fallRef.current);
    setFinished(true);
  };

  const coins = Math.max(5, scoreRef.current * 4);

  if (!started) {
    return (
      <View style={styles.center}>
        <Text style={styles.gameTitle}>🧺 Attrape & Gagne!</Text>
        <Text style={styles.gameDesc}>Déplacez le panier pour attraper les items!{'\n'}Évitez les 💩</Text>
        <View style={styles.legendRow}>
          {FALLING_ITEMS.map(i => <Text key={i.emoji} style={styles.legendItem}>{i.emoji} {i.bad ? '-2' : `+${i.points}`}</Text>)}
        </View>
        <TouchableOpacity style={styles.startBtn} onPress={startGame}><Text style={styles.startText}>▶ Jouer</Text></TouchableOpacity>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}><Text style={styles.closeText}>Retour</Text></TouchableOpacity>
      </View>
    );
  }

  if (finished) {
    return (
      <View style={styles.center}>
        <Text style={styles.resultTitle}>🎉 Résultat!</Text>
        <Text style={styles.resultScore}>{scoreRef.current}</Text>
        <Text style={styles.resultLabel}>points marqués</Text>
        <View style={styles.rewardBox}><Text style={styles.rewardText}>🪙 {coins} pièces!</Text></View>
        <TouchableOpacity style={styles.startBtn} onPress={() => onFinish(coins)}><Text style={styles.startText}>Réclamer</Text></TouchableOpacity>
        <TouchableOpacity style={styles.startBtn2} onPress={startGame}><Text style={styles.startText2}>Rejouer</Text></TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.gameContainer}>
      <View style={styles.hud}>
        <Text style={styles.hudText}>⭐ {score}</Text>
        <Text style={styles.hudText}>⏱ {timeLeft}s</Text>
        <Text style={styles.hudText}>{'❤️'.repeat(lives)}</Text>
      </View>
      <View style={[styles.gameArea]} {...panResponder.panHandlers}>
        {items.map(item => (
          <Text key={item.id} style={[styles.fallingItem, { left: item.x, top: item.y }]}>{item.emoji}</Text>
        ))}
        <Text style={[styles.basket, { left: basketX, bottom: 20 }]}>🧺</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: SIZES.lg },
  gameTitle: { fontSize: 26, fontWeight: '800', color: COLORS.text },
  gameDesc: { fontSize: 14, color: COLORS.textLight, textAlign: 'center', lineHeight: 22 },
  legendRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' },
  legendItem: { fontSize: 16, fontWeight: '600' },
  startBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusFull, paddingVertical: 14, paddingHorizontal: 40 },
  startText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  startBtn2: { backgroundColor: '#FFF', borderRadius: SIZES.radiusFull, paddingVertical: 12, paddingHorizontal: 32, borderWidth: 2, borderColor: COLORS.primary },
  startText2: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  closeBtn: { padding: 10 },
  closeText: { color: COLORS.textLight, fontSize: 14 },
  gameContainer: { flex: 1, backgroundColor: '#FFF5F8' },
  hud: { flexDirection: 'row', justifyContent: 'space-between', padding: SIZES.md, backgroundColor: '#FFF' },
  hudText: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  gameArea: { height: GAME_AREA_HEIGHT, position: 'relative', overflow: 'hidden', borderBottomWidth: 2, borderBottomColor: COLORS.border },
  fallingItem: { position: 'absolute', fontSize: ITEM_SIZE - 8 },
  basket: { position: 'absolute', fontSize: 44, width: BASKET_WIDTH },
  resultTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  resultScore: { fontSize: 72, fontWeight: '900', color: COLORS.primary },
  resultLabel: { fontSize: 16, color: COLORS.textLight },
  rewardBox: { backgroundColor: '#FFF9E6', borderRadius: SIZES.radius, padding: SIZES.md, alignItems: 'center' },
  rewardText: { fontSize: 20, fontWeight: '800', color: '#B8860B' },
});
