import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { XP_PER_LEVEL } from '../data/pets';
import { DAILY_QUESTS, LONG_TERM_QUESTS, getDailyReward } from '../data/quests';

const STORAGE_KEY = '@petlife_save_v1';

const initialState = {
  // Onboarding
  gameStarted: false,

  // Pet data
  pet: null,

  // Player stats
  player: {
    level: 1,
    xp: 0,
    coins: 100,
    totalCoinsEarned: 0,
    totalCoinsSpent: 0,
  },

  // Daily system
  lastLogin: null,
  streak: 0,
  dailyRewardClaimed: false,

  // Quests progress
  dailyQuestProgress: {},
  dailyQuestsCompleted: [],
  dailyQuestsDate: null,

  longTermQuestProgress: {},
  longTermQuestsCompleted: [],

  // Lifetime stats (for quests)
  lifetimeStats: {
    totalFeed: 0,
    totalPlay: 0,
    totalWash: 0,
    totalPet: 0,
    totalMinigameWins: 0,
  },

  // Inventory
  inventory: [],
  equippedAccessory: null,

  // Decorations (owned)
  ownedDecorations: [],

  // Notifications
  notifications: [],
};

function petReducer(state, action) {
  switch (action.type) {
    case 'LOAD_STATE':
      return { ...state, ...action.payload };

    case 'START_GAME':
      return { ...state, gameStarted: true, pet: action.payload.pet, player: { ...state.player, ...action.payload.player } };

    case 'UPDATE_PET_STATS': {
      if (!state.pet) return state;
      const stats = { ...state.pet.stats };
      Object.keys(action.payload).forEach(key => {
        stats[key] = Math.max(0, Math.min(100, stats[key] + action.payload[key]));
      });
      return { ...state, pet: { ...state.pet, stats } };
    }

    case 'ADD_XP': {
      const xpGain = action.payload;
      let newXP = state.pet.xp + xpGain;
      let newLevel = state.pet.level;
      while (newXP >= XP_PER_LEVEL(newLevel)) {
        newXP -= XP_PER_LEVEL(newLevel);
        newLevel++;
      }
      const newBond = Math.min(100, state.pet.bond + xpGain * 0.05);
      return { ...state, pet: { ...state.pet, xp: newXP, level: newLevel, bond: newBond } };
    }

    case 'ADD_COINS': {
      const total = state.player.totalCoinsEarned + Math.max(0, action.payload);
      return {
        ...state,
        player: {
          ...state.player,
          coins: Math.max(0, state.player.coins + action.payload),
          totalCoinsEarned: action.payload > 0 ? total : state.player.totalCoinsEarned,
          totalCoinsSpent: action.payload < 0 ? state.player.totalCoinsSpent + Math.abs(action.payload) : state.player.totalCoinsSpent,
        },
      };
    }

    case 'ADD_PLAYER_XP': {
      let newXP = state.player.xp + action.payload;
      let newLevel = state.player.level;
      const threshold = newLevel * 200;
      if (newXP >= threshold) {
        newXP -= threshold;
        newLevel++;
      }
      return { ...state, player: { ...state.player, xp: newXP, level: newLevel } };
    }

    case 'CLAIM_DAILY_REWARD':
      return { ...state, dailyRewardClaimed: true, streak: action.payload.streak };

    case 'UPDATE_LOGIN':
      return { ...state, lastLogin: action.payload.date, streak: action.payload.streak, dailyRewardClaimed: action.payload.claimed };

    case 'UPDATE_QUEST_PROGRESS': {
      const { questId, value, isDaily } = action.payload;
      if (isDaily) {
        const current = state.dailyQuestProgress[questId] || 0;
        return { ...state, dailyQuestProgress: { ...state.dailyQuestProgress, [questId]: current + value } };
      } else {
        const current = state.longTermQuestProgress[questId] || 0;
        return { ...state, longTermQuestProgress: { ...state.longTermQuestProgress, [questId]: current + value } };
      }
    }

    case 'COMPLETE_QUEST': {
      const { questId, isDaily } = action.payload;
      if (isDaily) {
        return { ...state, dailyQuestsCompleted: [...state.dailyQuestsCompleted, questId] };
      } else {
        return { ...state, longTermQuestsCompleted: [...state.longTermQuestsCompleted, questId] };
      }
    }

    case 'RESET_DAILY_QUESTS':
      return { ...state, dailyQuestProgress: {}, dailyQuestsCompleted: [], dailyQuestsDate: action.payload };

    case 'ADD_TO_INVENTORY': {
      const existing = state.inventory.find(i => i.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          inventory: state.inventory.map(i => i.id === action.payload.id ? { ...i, quantity: i.quantity + 1 } : i),
        };
      }
      return { ...state, inventory: [...state.inventory, { ...action.payload, quantity: 1 }] };
    }

    case 'USE_ITEM': {
      const updated = state.inventory.map(i => i.id === action.payload ? { ...i, quantity: i.quantity - 1 } : i).filter(i => i.quantity > 0);
      return { ...state, inventory: updated };
    }

    case 'EQUIP_ACCESSORY':
      return { ...state, equippedAccessory: action.payload };

    case 'ADD_DECORATION':
      return { ...state, ownedDecorations: [...state.ownedDecorations, action.payload] };

    case 'UPDATE_LIFETIME_STATS': {
      const key = action.payload;
      return { ...state, lifetimeStats: { ...state.lifetimeStats, [key]: (state.lifetimeStats[key] || 0) + 1 } };
    }

    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications].slice(0, 20) };

    case 'TICK': {
      if (!state.pet) return state;
      const now = Date.now();
      const lastTick = state.pet.lastTick || now;
      const minutesPassed = (now - lastTick) / 60000;
      if (minutesPassed < 0.5) return { ...state, pet: { ...state.pet, lastTick: now } };

      const decay = {
        hunger: -minutesPassed * 0.5,
        happiness: -minutesPassed * 0.3,
        energy: -minutesPassed * 0.2,
        cleanliness: -minutesPassed * 0.15,
      };

      const stats = { ...state.pet.stats };
      Object.keys(decay).forEach(key => {
        stats[key] = Math.max(0, Math.min(100, stats[key] + decay[key]));
      });

      return { ...state, pet: { ...state.pet, stats, lastTick: now } };
    }

    default:
      return state;
  }
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(petReducer, initialState);

  useEffect(() => {
    loadGame();
  }, []);

  useEffect(() => {
    if (state.gameStarted) {
      saveGame(state);
    }
  }, [state]);

  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'TICK' });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadGame = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        dispatch({ type: 'LOAD_STATE', payload: parsed });
        checkDailyReset(parsed);
      }
    } catch (e) {
      console.log('Load error:', e);
    }
  };

  const saveGame = async (gameState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch (e) {
      console.log('Save error:', e);
    }
  };

  const checkDailyReset = (savedState) => {
    const today = new Date().toDateString();
    const lastLogin = savedState.lastLogin;

    if (lastLogin !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const isStreak = lastLogin === yesterday;
      const newStreak = isStreak ? (savedState.streak || 0) + 1 : 1;
      dispatch({ type: 'UPDATE_LOGIN', payload: { date: today, streak: newStreak, claimed: false } });
      dispatch({ type: 'RESET_DAILY_QUESTS', payload: today });
    }
  };

  const feedPet = useCallback((item) => {
    const effect = item?.effect || { hunger: 15 };
    dispatch({ type: 'UPDATE_PET_STATS', payload: effect });
    dispatch({ type: 'ADD_XP', payload: 5 });
    dispatch({ type: 'ADD_PLAYER_XP', payload: 3 });
    dispatch({ type: 'UPDATE_LIFETIME_STATS', payload: 'totalFeed' });
    updateDailyQuestProgress('feed', 1);
    updateLongTermQuestProgress('feed_total_50', 1);
  }, []);

  const washPet = useCallback(() => {
    dispatch({ type: 'UPDATE_PET_STATS', payload: { cleanliness: 40, happiness: 5 } });
    dispatch({ type: 'ADD_XP', payload: 8 });
    dispatch({ type: 'ADD_PLAYER_XP', payload: 5 });
    dispatch({ type: 'UPDATE_LIFETIME_STATS', payload: 'totalWash' });
    updateDailyQuestProgress('wash', 1);
  }, []);

  const petAnimal = useCallback(() => {
    dispatch({ type: 'UPDATE_PET_STATS', payload: { happiness: 10, energy: -2 } });
    dispatch({ type: 'ADD_XP', payload: 3 });
    dispatch({ type: 'ADD_PLAYER_XP', payload: 2 });
    dispatch({ type: 'UPDATE_LIFETIME_STATS', payload: 'totalPet' });
    updateDailyQuestProgress('pet', 1);
  }, []);

  const playWithPet = useCallback(() => {
    dispatch({ type: 'UPDATE_PET_STATS', payload: { happiness: 20, energy: -15, hunger: -5 } });
    dispatch({ type: 'ADD_XP', payload: 10 });
    dispatch({ type: 'ADD_PLAYER_XP', payload: 8 });
    dispatch({ type: 'UPDATE_LIFETIME_STATS', payload: 'totalPlay' });
    updateDailyQuestProgress('play', 1);
    updateLongTermQuestProgress('play_total_30', 1);
  }, []);

  const updateDailyQuestProgress = (action, value) => {
    DAILY_QUESTS.forEach(quest => {
      if (quest.action === action) {
        dispatch({ type: 'UPDATE_QUEST_PROGRESS', payload: { questId: quest.id, value, isDaily: true } });
      }
    });
  };

  const updateLongTermQuestProgress = (questId, value) => {
    dispatch({ type: 'UPDATE_QUEST_PROGRESS', payload: { questId, value, isDaily: false } });
  };

  const claimDailyReward = useCallback(() => {
    if (state.dailyRewardClaimed) return false;
    const reward = getDailyReward(state.streak || 1);
    dispatch({ type: 'ADD_COINS', payload: reward.coins });
    dispatch({ type: 'CLAIM_DAILY_REWARD', payload: { streak: state.streak } });
    if (reward.bonus?.type === 'xp') {
      dispatch({ type: 'ADD_XP', payload: reward.bonus.amount });
    }
    return reward;
  }, [state.dailyRewardClaimed, state.streak]);

  const buyItem = useCallback((item) => {
    if (state.player.coins < item.price) return false;
    dispatch({ type: 'ADD_COINS', payload: -item.price });
    if (item.category === 'decoration') {
      dispatch({ type: 'ADD_DECORATION', payload: item.id });
    } else {
      dispatch({ type: 'ADD_TO_INVENTORY', payload: item });
    }
    return true;
  }, [state.player.coins]);

  const useItem = useCallback((itemId, item) => {
    const invItem = state.inventory.find(i => i.id === itemId);
    if (!invItem) return false;
    if (item.category === 'accessory') {
      dispatch({ type: 'EQUIP_ACCESSORY', payload: itemId });
    } else if (item.effect) {
      dispatch({ type: 'UPDATE_PET_STATS', payload: item.effect });
      dispatch({ type: 'USE_ITEM', payload: itemId });
    }
    return true;
  }, [state.inventory]);

  const recordMinigameWin = useCallback((coins) => {
    dispatch({ type: 'ADD_COINS', payload: coins });
    dispatch({ type: 'ADD_XP', payload: 15 });
    dispatch({ type: 'ADD_PLAYER_XP', payload: 10 });
    dispatch({ type: 'UPDATE_LIFETIME_STATS', payload: 'totalMinigameWins' });
    updateDailyQuestProgress('minigame', 1);
    updateLongTermQuestProgress('minigame_10', 1);
  }, []);

  const addNotification = useCallback((msg) => {
    dispatch({ type: 'ADD_NOTIFICATION', payload: { id: Date.now(), message: msg, time: new Date().toLocaleTimeString() } });
  }, []);

  return (
    <GameContext.Provider value={{
      state,
      dispatch,
      feedPet,
      washPet,
      petAnimal,
      playWithPet,
      claimDailyReward,
      buyItem,
      useItem,
      recordMinigameWin,
      addNotification,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be inside GameProvider');
  return ctx;
};
