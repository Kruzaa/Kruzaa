import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

const EMOJIS = ['🐾', '🦴', '🐟', '🎾', '💕', '⭐', '🌟', '🏆'];

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

const createCards = () => {
  const pairs = [...EMOJIS, ...EMOJIS];
  return shuffle(pairs).map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));
};

export default function MemoryGame({ onFinish, onClose }) {
  const [cards, setCards] = useState([]);
  const [selected, setSelected] = useState([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [locked, setLocked] = useState(false);

  const startGame = () => {
    setCards(createCards());
    setSelected([]);
    setMoves(0);
    setMatches(0);
    setStarted(true);
    setFinished(false);
  };

  const flipCard = (card) => {
    if (locked || card.flipped || card.matched) return;
    if (selected.length === 2) return;

    const newCards = cards.map(c => c.id === card.id ? { ...c, flipped: true } : c);
    setCards(newCards);
    const newSelected = [...selected, card];
    setSelected(newSelected);

    if (newSelected.length === 2) {
      setMoves(m => m + 1);
      setLocked(true);
      setTimeout(() => {
        const [a, b] = newSelected;
        if (a.emoji === b.emoji) {
          setCards(prev => prev.map(c => (c.id === a.id || c.id === b.id) ? { ...c, matched: true } : c));
          const newMatches = matches + 1;
          setMatches(newMatches);
          if (newMatches === EMOJIS.length) {
            setFinished(true);
          }
        } else {
          setCards(prev => prev.map(c => (c.id === a.id || c.id === b.id) ? { ...c, flipped: false } : c));
        }
        setSelected([]);
        setLocked(false);
      }, 800);
    }
  };

  const coins = Math.max(10, 80 - moves * 2);
  const stars = moves <= 12 ? 3 : moves <= 18 ? 2 : 1;

  if (!started) {
    return (
      <View style={styles.center}>
        <Text style={styles.gameTitle}>🧠 Memory</Text>
        <Text style={styles.gameDesc}>Retrouvez les paires de cartes!{'\n'}Moins de coups = Plus de pièces!</Text>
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
        <Text style={styles.resultTitle}>🎉 Bravo!</Text>
        <Text style={styles.stars}>{'⭐'.repeat(stars)}</Text>
        <Text style={styles.movesText}>{moves} coups</Text>
        <View style={styles.rewardBox}>
          <Text style={styles.rewardText}>🪙 {coins} pièces!</Text>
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
    <View style={styles.container}>
      <View style={styles.hud}>
        <Text style={styles.hudText}>🔄 {moves} coups</Text>
        <Text style={styles.hudText}>💕 {matches}/{EMOJIS.length}</Text>
      </View>
      <View style={styles.grid}>
        {cards.map(card => (
          <TouchableOpacity key={card.id} style={[styles.card, card.matched && styles.cardMatched, card.flipped && !card.matched && styles.cardFlipped]} onPress={() => flipCard(card)} activeOpacity={0.8}>
            {card.flipped || card.matched ? (
              <Text style={styles.cardEmoji}>{card.emoji}</Text>
            ) : (
              <Text style={styles.cardBack}>❓</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F8', padding: SIZES.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: SIZES.lg },
  gameTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  gameDesc: { fontSize: 15, color: COLORS.textLight, textAlign: 'center', lineHeight: 22 },
  hud: { flexDirection: 'row', justifyContent: 'space-between', padding: SIZES.sm, backgroundColor: '#FFF', borderRadius: SIZES.radius, marginBottom: SIZES.md },
  hudText: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  card: { width: 72, height: 72, backgroundColor: COLORS.primary, borderRadius: SIZES.radius, alignItems: 'center', justifyContent: 'center' },
  cardFlipped: { backgroundColor: '#FFD6E7' },
  cardMatched: { backgroundColor: '#D4EDDA', borderWidth: 2, borderColor: COLORS.accent },
  cardEmoji: { fontSize: 32 },
  cardBack: { fontSize: 28 },
  startBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusFull, paddingVertical: 14, paddingHorizontal: 40 },
  startText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  startBtn2: { backgroundColor: '#FFF', borderRadius: SIZES.radiusFull, paddingVertical: 12, paddingHorizontal: 32, borderWidth: 2, borderColor: COLORS.primary },
  startText2: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  closeBtn: { padding: 10 },
  closeText: { color: COLORS.textLight, fontSize: 14 },
  resultTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  stars: { fontSize: 36 },
  movesText: { fontSize: 16, color: COLORS.textLight },
  rewardBox: { backgroundColor: '#FFF9E6', borderRadius: SIZES.radius, padding: SIZES.md, alignItems: 'center' },
  rewardText: { fontSize: 20, fontWeight: '800', color: '#B8860B' },
});
