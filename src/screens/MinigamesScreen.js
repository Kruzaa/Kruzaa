import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { useGame } from '../context/GameContext';
import TapGame from '../minigames/TapGame';
import MemoryGame from '../minigames/MemoryGame';
import CatchGame from '../minigames/CatchGame';

const GAMES = [
  { id: 'tap', title: 'Attrape-tout', emoji: '🐾', desc: 'Tapez rapidement sur les icônes!', color: '#FF6B9D', difficulty: 'Facile', coins: '5-60' },
  { id: 'memory', title: 'Memory', emoji: '🧠', desc: 'Retrouvez les paires de cartes', color: '#4D96FF', difficulty: 'Moyen', coins: '10-80' },
  { id: 'catch', title: 'Attrape & Gagne', emoji: '🧺', desc: 'Attrapez les items qui tombent!', color: '#6BCB77', difficulty: 'Difficile', coins: '5-100' },
];

export default function MinigamesScreen() {
  const { state, recordMinigameWin } = useGame();
  const [activeGame, setActiveGame] = useState(null);
  const [lastWin, setLastWin] = useState(null);

  const handleFinish = (coins) => {
    recordMinigameWin(coins);
    setLastWin(coins);
    setActiveGame(null);
  };

  const { lifetimeStats, player } = state;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🕹️ Mini-jeux</Text>
        <View style={styles.coinBox}>
          <Text style={styles.coinText}>🪙 {player.coins}</Text>
        </View>
      </View>

      {lastWin && (
        <View style={styles.winBanner}>
          <Text style={styles.winText}>🎉 Super! Vous avez gagné {lastWin} 🪙!</Text>
        </View>
      )}

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{lifetimeStats.totalMinigameWins}</Text>
          <Text style={styles.statLabel}>Parties gagnées</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>🥇</Text>
          <Text style={styles.statLabel}>Records</Text>
        </View>
      </View>

      {GAMES.map(game => (
        <TouchableOpacity key={game.id} style={[styles.gameCard, { borderLeftColor: game.color }]} onPress={() => { setLastWin(null); setActiveGame(game.id); }} activeOpacity={0.85}>
          <View style={[styles.gameIcon, { backgroundColor: `${game.color}20` }]}>
            <Text style={{ fontSize: 36 }}>{game.emoji}</Text>
          </View>
          <View style={styles.gameInfo}>
            <Text style={styles.gameTitle}>{game.title}</Text>
            <Text style={styles.gameDesc}>{game.desc}</Text>
            <View style={styles.tagRow}>
              <View style={[styles.diffTag, { backgroundColor: `${game.color}20` }]}>
                <Text style={[styles.diffText, { color: game.color }]}>{game.difficulty}</Text>
              </View>
              <Text style={styles.coinsRange}>🪙 {game.coins}</Text>
            </View>
          </View>
          <Text style={[styles.playArrow, { color: game.color }]}>▶</Text>
        </TouchableOpacity>
      ))}

      <Modal visible={!!activeGame} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{GAMES.find(g => g.id === activeGame)?.title}</Text>
            <TouchableOpacity onPress={() => setActiveGame(null)} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>
          {activeGame === 'tap' && <TapGame onFinish={handleFinish} onClose={() => setActiveGame(null)} />}
          {activeGame === 'memory' && <MemoryGame onFinish={handleFinish} onClose={() => setActiveGame(null)} />}
          {activeGame === 'catch' && <CatchGame onFinish={handleFinish} onClose={() => setActiveGame(null)} />}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.sm },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  coinBox: { backgroundColor: '#FFF9E6', borderRadius: SIZES.radiusFull, paddingHorizontal: 12, paddingVertical: 6, ...SHADOWS.small },
  coinText: { fontSize: 14, fontWeight: '800', color: '#B8860B' },
  winBanner: { backgroundColor: '#D4EDDA', borderRadius: SIZES.radius, padding: 12, marginBottom: SIZES.sm, alignItems: 'center' },
  winText: { fontSize: 15, fontWeight: '700', color: '#155724' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: SIZES.md },
  statBox: { flex: 1, backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, alignItems: 'center', ...SHADOWS.small },
  statValue: { fontSize: 28, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  gameCard: { backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, flexDirection: 'row', alignItems: 'center', marginBottom: 10, borderLeftWidth: 4, ...SHADOWS.small },
  gameIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  gameInfo: { flex: 1 },
  gameTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  gameDesc: { fontSize: 13, color: COLORS.textLight, marginTop: 2, marginBottom: 6 },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  diffTag: { borderRadius: SIZES.radiusFull, paddingHorizontal: 8, paddingVertical: 3 },
  diffText: { fontSize: 11, fontWeight: '700' },
  coinsRange: { fontSize: 12, color: '#B8860B', fontWeight: '600' },
  playArrow: { fontSize: 22, fontWeight: '800', paddingLeft: 8 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SIZES.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F0F0F0', alignItems: 'center', justifyContent: 'center' },
  closeBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.text },
});
