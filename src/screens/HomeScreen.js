import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { useGame } from '../context/GameContext';
import PetDisplay from '../components/PetDisplay';
import StatBar from '../components/StatBar';
import DailyReward from '../components/DailyReward';
import { XP_PER_LEVEL } from '../data/pets';
import { SHOP_ITEMS } from '../data/items';

export default function HomeScreen({ navigation }) {
  const { state, feedPet, washPet, petAnimal, playWithPet, claimDailyReward, useItem } = useGame();
  const [showReward, setShowReward] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState([]);

  const { pet, player, streak, dailyRewardClaimed, inventory, equippedAccessory } = state;

  useEffect(() => {
    if (!dailyRewardClaimed && pet) {
      setTimeout(() => setShowReward(true), 1000);
    }
  }, []);

  const showFloat = (text, color = COLORS.success) => {
    const id = Date.now();
    setFloatingTexts(prev => [...prev, { id, text, color }]);
    setTimeout(() => setFloatingTexts(prev => prev.filter(f => f.id !== id)), 1500);
  };

  const handleFeed = () => {
    const food = inventory.find(i => i.category === 'food');
    if (food) {
      const item = SHOP_ITEMS.find(s => s.id === food.id);
      useItem(food.id, item);
      feedPet(item);
      showFloat(`+${item.effect.hunger} 🍖`, COLORS.hunger);
    } else {
      feedPet();
      showFloat('+15 🍖', COLORS.hunger);
    }
  };

  const handleWash = () => {
    if (pet.stats.energy < 20) { Alert.alert('Fatigué!', 'Votre animal est trop fatigué pour un bain.'); return; }
    washPet();
    showFloat('+40 🚿', COLORS.cleanliness);
  };

  const handlePet = () => {
    petAnimal();
    showFloat('+10 💕', COLORS.happiness);
  };

  const handlePlay = () => {
    if (pet.stats.energy < 15) { Alert.alert('Fatigué!', 'Votre animal a besoin de se reposer.'); return; }
    playWithPet();
    showFloat('+20 ⭐', COLORS.happiness);
  };

  const handleClaimReward = () => {
    const reward = claimDailyReward();
    setShowReward(false);
    if (reward) showFloat(`+${reward.coins} 🪙`, COLORS.coin);
  };

  const xpNeeded = XP_PER_LEVEL(pet?.level || 1);
  const xpPct = pet ? (pet.xp / xpNeeded) * 100 : 0;

  const alerts = [];
  if (pet?.stats.hunger < 30) alerts.push({ emoji: '🍽️', text: 'A faim!' });
  if (pet?.stats.happiness < 30) alerts.push({ emoji: '😢', text: 'Triste!' });
  if (pet?.stats.energy < 20) alerts.push({ emoji: '💤', text: 'Fatigué!' });
  if (pet?.stats.cleanliness < 25) alerts.push({ emoji: '🛁', text: 'Sale!' });

  if (!pet) return null;

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#FFF5F8', '#FFF']} style={StyleSheet.absoluteFill} />

      <View style={styles.topBar}>
        <View style={styles.coinBox}>
          <Text style={styles.coinEmoji}>🪙</Text>
          <Text style={styles.coinText}>{player.coins}</Text>
        </View>
        <View style={styles.levelBox}>
          <Text style={styles.levelText}>Niv. {player.level}</Text>
          <View style={styles.playerXpTrack}>
            <View style={[styles.playerXpFill, { width: `${Math.min(100, (player.xp / (player.level * 200)) * 100)}%` }]} />
          </View>
        </View>
        <TouchableOpacity style={styles.streakBadge}>
          <Text>🔥 {streak}</Text>
        </TouchableOpacity>
      </View>

      {alerts.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.alertsRow} contentContainerStyle={{ gap: 8, paddingHorizontal: SIZES.md }}>
          {alerts.map((a, i) => (
            <View key={i} style={styles.alertBadge}>
              <Text style={styles.alertText}>{a.emoji} {a.text}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      <View style={{ position: 'relative' }}>
        <PetDisplay pet={pet} equippedAccessory={equippedAccessory} onTap={handlePet} />
        {floatingTexts.map(f => (
          <Text key={f.id} style={[styles.float, { color: f.color }]}>{f.text}</Text>
        ))}
      </View>

      <View style={styles.xpRow}>
        <Text style={styles.xpLabel}>XP: {pet.xp}/{xpNeeded}</Text>
        <View style={styles.xpTrack}>
          <LinearGradient colors={['#A29BFE', '#6C5CE7']} style={[styles.xpFill, { width: `${xpPct}%` }]} />
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.statsCard}>
          <Text style={styles.sectionTitle}>État de {pet.name}</Text>
          <StatBar label="Faim" emoji="🍽️" value={pet.stats.hunger} color={COLORS.hunger} />
          <StatBar label="Bonheur" emoji="😊" value={pet.stats.happiness} color={COLORS.happiness} />
          <StatBar label="Énergie" emoji="⚡" value={pet.stats.energy} color={COLORS.energy} />
          <StatBar label="Propreté" emoji="🚿" value={pet.stats.cleanliness} color={COLORS.cleanliness} />
        </View>

        <View style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Actions</Text>
          <View style={styles.actionsGrid}>
            {[
              { label: 'Nourrir', emoji: '🍖', color: '#FF6348', onPress: handleFeed },
              { label: 'Câliner', emoji: '💕', color: '#FF6B9D', onPress: handlePet },
              { label: 'Laver', emoji: '🛁', color: '#4D96FF', onPress: handleWash },
              { label: 'Jouer', emoji: '🎮', color: '#6BCB77', onPress: handlePlay },
            ].map((action) => (
              <TouchableOpacity key={action.label} style={[styles.actionBtn, { backgroundColor: `${action.color}15`, borderColor: action.color }]} onPress={action.onPress} activeOpacity={0.8}>
                <Text style={styles.actionEmoji}>{action.emoji}</Text>
                <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {inventory.length > 0 && (
          <View style={styles.inventoryCard}>
            <Text style={styles.sectionTitle}>Inventaire</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {inventory.map((item) => {
                const shopItem = SHOP_ITEMS.find(s => s.id === item.id);
                return (
                  <TouchableOpacity key={item.id} style={styles.invItem} onPress={() => useItem(item.id, shopItem)}>
                    <Text style={{ fontSize: 26 }}>{item.emoji}</Text>
                    <Text style={styles.invQty}>x{item.quantity}</Text>
                    <Text style={styles.invName}>{item.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        <View style={styles.quickNav}>
          <TouchableOpacity style={styles.navBtn} onPress={() => navigation.navigate('Minigames')}>
            <Text style={styles.navEmoji}>🕹️</Text>
            <Text style={styles.navLabel}>Mini-jeux</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={() => navigation.navigate('Quests')}>
            <Text style={styles.navEmoji}>📋</Text>
            <Text style={styles.navLabel}>Quêtes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={() => setShowReward(true)}>
            <Text style={styles.navEmoji}>🎁</Text>
            <Text style={styles.navLabel}>Récompense</Text>
            {!dailyRewardClaimed && <View style={styles.dot} />}
          </TouchableOpacity>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      <DailyReward
        visible={showReward}
        streak={streak || 1}
        onClaim={handleClaimReward}
        onClose={() => setShowReward(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.md, paddingVertical: SIZES.sm, gap: 8 },
  coinBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF9E6', borderRadius: SIZES.radiusFull, paddingHorizontal: 12, paddingVertical: 6, gap: 4, ...SHADOWS.small },
  coinEmoji: { fontSize: 16 },
  coinText: { fontSize: 15, fontWeight: '800', color: '#B8860B' },
  levelBox: { flex: 1 },
  levelText: { fontSize: 12, fontWeight: '700', color: COLORS.primary, marginBottom: 2 },
  playerXpTrack: { height: 5, backgroundColor: '#EEE', borderRadius: 3, overflow: 'hidden' },
  playerXpFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  streakBadge: { backgroundColor: '#FFF3E0', borderRadius: SIZES.radiusFull, paddingHorizontal: 10, paddingVertical: 6 },
  alertsRow: { maxHeight: 36, marginBottom: 4 },
  alertBadge: { backgroundColor: '#FFF3CD', borderRadius: SIZES.radiusFull, paddingHorizontal: 10, paddingVertical: 4 },
  alertText: { fontSize: 12, fontWeight: '700', color: '#856404' },
  float: { position: 'absolute', top: 10, alignSelf: 'center', fontSize: 18, fontWeight: '800', opacity: 0.9 },
  xpRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.lg, gap: 8, marginBottom: 4 },
  xpLabel: { fontSize: 11, color: COLORS.textLight, width: 80 },
  xpTrack: { flex: 1, height: 6, backgroundColor: '#E0D0FF', borderRadius: 3, overflow: 'hidden' },
  xpFill: { height: '100%', borderRadius: 3 },
  scroll: { flex: 1, paddingHorizontal: SIZES.md },
  statsCard: { backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, marginBottom: SIZES.sm, ...SHADOWS.small },
  actionsCard: { backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, marginBottom: SIZES.sm, ...SHADOWS.small },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: SIZES.sm },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionBtn: { flex: 1, minWidth: '45%', alignItems: 'center', padding: SIZES.md, borderRadius: SIZES.radius, borderWidth: 1.5 },
  actionEmoji: { fontSize: 30, marginBottom: 4 },
  actionLabel: { fontSize: 13, fontWeight: '700' },
  inventoryCard: { backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, marginBottom: SIZES.sm, ...SHADOWS.small },
  invItem: { alignItems: 'center', backgroundColor: '#F8F8F8', borderRadius: SIZES.radius, padding: 10, minWidth: 70 },
  invQty: { fontSize: 11, color: COLORS.primary, fontWeight: '700' },
  invName: { fontSize: 10, color: COLORS.textLight, textAlign: 'center', marginTop: 2 },
  quickNav: { flexDirection: 'row', gap: 10, marginBottom: SIZES.sm },
  navBtn: { flex: 1, backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, alignItems: 'center', ...SHADOWS.small, position: 'relative' },
  navEmoji: { fontSize: 26, marginBottom: 4 },
  navLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  dot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.danger },
});
