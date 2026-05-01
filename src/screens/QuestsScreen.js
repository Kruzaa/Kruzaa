import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { useGame } from '../context/GameContext';
import { DAILY_QUESTS, LONG_TERM_QUESTS } from '../data/quests';

export default function QuestsScreen() {
  const { state, dispatch } = useGame();
  const [activeTab, setActiveTab] = useState('daily');

  const { dailyQuestProgress, dailyQuestsCompleted, longTermQuestProgress, longTermQuestsCompleted, pet } = state;

  const getDailyProgress = (quest) => {
    const progress = dailyQuestProgress[quest.id] || 0;
    return { progress, completed: dailyQuestsCompleted.includes(quest.id), pct: Math.min(100, (progress / quest.target) * 100) };
  };

  const getLongTermProgress = (quest) => {
    let progress = longTermQuestProgress[quest.id] || 0;
    if (quest.action === 'level') progress = pet?.level || 1;
    if (quest.action === 'bond') progress = pet?.bond || 0;
    if (quest.action === 'streak') progress = state.streak || 0;
    if (quest.action === 'total_feed') progress = state.lifetimeStats.totalFeed;
    if (quest.action === 'total_play') progress = state.lifetimeStats.totalPlay;
    if (quest.action === 'total_minigame_wins') progress = state.lifetimeStats.totalMinigameWins;
    if (quest.action === 'total_spent') progress = state.player.totalCoinsSpent;
    const completed = longTermQuestsCompleted.includes(quest.id);
    return { progress, completed, pct: Math.min(100, (progress / quest.target) * 100) };
  };

  const claimDailyQuest = (quest) => {
    const { progress, completed } = getDailyProgress(quest);
    if (completed) return;
    if (progress < quest.target) { Alert.alert('Pas encore!', `Progression: ${progress}/${quest.target}`); return; }
    dispatch({ type: 'COMPLETE_QUEST', payload: { questId: quest.id, isDaily: true } });
    dispatch({ type: 'ADD_COINS', payload: quest.reward.coins });
    dispatch({ type: 'ADD_XP', payload: quest.reward.xp });
    Alert.alert('🎉 Quête complète!', `+${quest.reward.coins} 🪙 +${quest.reward.xp} XP`);
  };

  const claimLongTermQuest = (quest) => {
    const { progress, completed } = getLongTermProgress(quest);
    if (completed) return;
    if (progress < quest.target) { Alert.alert('Pas encore!', `Progression: ${Math.round(progress)}/${quest.target}`); return; }
    dispatch({ type: 'COMPLETE_QUEST', payload: { questId: quest.id, isDaily: false } });
    dispatch({ type: 'ADD_COINS', payload: quest.reward.coins });
    if (quest.reward.xp) dispatch({ type: 'ADD_XP', payload: quest.reward.xp });
    Alert.alert('🏆 Quête accomplie!', `+${quest.reward.coins} 🪙${quest.reward.xp ? ` +${quest.reward.xp} XP` : ''}`);
  };

  const completedDaily = dailyQuestsCompleted.length;
  const totalDaily = DAILY_QUESTS.length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📋 Quêtes</Text>
        {activeTab === 'daily' && (
          <View style={styles.progressBadge}>
            <Text style={styles.progressText}>{completedDaily}/{totalDaily}</Text>
          </View>
        )}
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, activeTab === 'daily' && styles.tabActive]} onPress={() => setActiveTab('daily')}>
          <Text style={[styles.tabText, activeTab === 'daily' && styles.tabTextActive]}>📅 Quotidiennes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'longterm' && styles.tabActive]} onPress={() => setActiveTab('longterm')}>
          <Text style={[styles.tabText, activeTab === 'longterm' && styles.tabTextActive]}>🏆 Objectives</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={{ padding: SIZES.md, gap: 10 }}>
        {activeTab === 'daily' && (
          <>
            <View style={styles.dailyProgressCard}>
              <Text style={styles.dailyProgressTitle}>Progression du jour</Text>
              <View style={styles.dailyProgressTrack}>
                <View style={[styles.dailyProgressFill, { width: `${(completedDaily / totalDaily) * 100}%` }]} />
              </View>
              <Text style={styles.dailyProgressText}>{completedDaily} sur {totalDaily} quêtes</Text>
            </View>

            {DAILY_QUESTS.map(quest => {
              const { progress, completed, pct } = getDailyProgress(quest);
              return (
                <View key={quest.id} style={[styles.questCard, completed && styles.questCardDone]}>
                  <Text style={styles.questEmoji}>{quest.emoji}</Text>
                  <View style={styles.questInfo}>
                    <Text style={styles.questTitle}>{quest.title}</Text>
                    <Text style={styles.questDesc}>{quest.description}</Text>
                    <View style={styles.questTrack}>
                      <View style={[styles.questFill, { width: `${pct}%`, backgroundColor: completed ? COLORS.accent : COLORS.primary }]} />
                    </View>
                    <Text style={styles.questProgress}>{Math.min(progress, quest.target)}/{quest.target}</Text>
                  </View>
                  <View style={styles.questRight}>
                    <Text style={styles.questReward}>🪙 {quest.reward.coins}</Text>
                    <TouchableOpacity
                      style={[styles.claimBtn, (pct < 100 || completed) && styles.claimBtnDisabled]}
                      onPress={() => claimDailyQuest(quest)}
                    >
                      <Text style={styles.claimText}>{completed ? '✓' : 'Claim'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {activeTab === 'longterm' && LONG_TERM_QUESTS.map(quest => {
          const { progress, completed, pct } = getLongTermProgress(quest);
          return (
            <View key={quest.id} style={[styles.questCard, completed && styles.questCardDone]}>
              <Text style={styles.questEmoji}>{quest.emoji}</Text>
              <View style={styles.questInfo}>
                <Text style={styles.questTitle}>{quest.title}</Text>
                <Text style={styles.questDesc}>{quest.description}</Text>
                <View style={styles.questTrack}>
                  <View style={[styles.questFill, { width: `${pct}%`, backgroundColor: completed ? COLORS.accent : COLORS.accentBlue }]} />
                </View>
                <Text style={styles.questProgress}>{Math.min(Math.round(progress), quest.target)}/{quest.target}</Text>
              </View>
              <View style={styles.questRight}>
                <Text style={styles.questReward}>🪙 {quest.reward.coins}</Text>
                <TouchableOpacity
                  style={[styles.claimBtn, { backgroundColor: COLORS.accentBlue }, (pct < 100 || completed) && styles.claimBtnDisabled]}
                  onPress={() => claimLongTermQuest(quest)}
                >
                  <Text style={styles.claimText}>{completed ? '✓' : 'Claim'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SIZES.md, paddingVertical: SIZES.sm },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  progressBadge: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusFull, paddingHorizontal: 12, paddingVertical: 4 },
  progressText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  tabs: { flexDirection: 'row', paddingHorizontal: SIZES.md, gap: 10, marginBottom: SIZES.sm },
  tab: { flex: 1, paddingVertical: 10, borderRadius: SIZES.radius, backgroundColor: '#FFF', alignItems: 'center', ...SHADOWS.small },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  tabTextActive: { color: '#FFF' },
  scroll: { flex: 1 },
  dailyProgressCard: { backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, marginBottom: 4, ...SHADOWS.small },
  dailyProgressTitle: { fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  dailyProgressTrack: { height: 8, backgroundColor: '#EEE', borderRadius: 4, overflow: 'hidden', marginBottom: 4 },
  dailyProgressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  dailyProgressText: { fontSize: 12, color: COLORS.textLight },
  questCard: { backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, flexDirection: 'row', alignItems: 'center', gap: 10, ...SHADOWS.small },
  questCardDone: { backgroundColor: '#F0FFF4', borderWidth: 1, borderColor: COLORS.accent },
  questEmoji: { fontSize: 30, width: 38, textAlign: 'center' },
  questInfo: { flex: 1 },
  questTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  questDesc: { fontSize: 12, color: COLORS.textLight, marginTop: 2, marginBottom: 5 },
  questTrack: { height: 5, backgroundColor: '#EEE', borderRadius: 3, overflow: 'hidden', marginBottom: 3 },
  questFill: { height: '100%', borderRadius: 3 },
  questProgress: { fontSize: 11, color: COLORS.textLight },
  questRight: { alignItems: 'center', gap: 6 },
  questReward: { fontSize: 12, fontWeight: '700', color: '#B8860B' },
  claimBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusFull, paddingVertical: 6, paddingHorizontal: 12 },
  claimBtnDisabled: { backgroundColor: '#CCC' },
  claimText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
});
