import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { useGame } from '../context/GameContext';
import { SHOP_ITEMS, SHOP_CATEGORIES } from '../data/items';

const CATEGORY_LABELS = { food: '🍖 Nourriture', toy: '🎾 Jouets', accessory: '👒 Accessoires', decoration: '🏠 Déco' };

export default function ShopScreen() {
  const { state, buyItem } = useGame();
  const [activeCategory, setActiveCategory] = useState('food');
  const [justBought, setJustBought] = useState(null);

  const { player, inventory, ownedDecorations } = state;

  const items = SHOP_ITEMS.filter(i => i.category === activeCategory);

  const handleBuy = (item) => {
    if (player.coins < item.price) {
      Alert.alert('Pas assez de pièces', `Il vous faut ${item.price - player.coins} pièces de plus.`);
      return;
    }
    const success = buyItem(item);
    if (success) {
      setJustBought(item.id);
      setTimeout(() => setJustBought(null), 1000);
    }
  };

  const isOwned = (item) => {
    if (item.category === 'decoration') return ownedDecorations.includes(item.id);
    return inventory.some(i => i.id === item.id);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🏪 Boutique</Text>
        <View style={styles.walletBox}>
          <Text style={styles.walletEmoji}>🪙</Text>
          <Text style={styles.walletAmount}>{player.coins}</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={{ gap: 8, paddingHorizontal: SIZES.md }}>
        {SHOP_CATEGORIES.map(cat => (
          <TouchableOpacity key={cat} style={[styles.catBtn, activeCategory === cat && styles.catBtnActive]} onPress={() => setActiveCategory(cat)}>
            <Text style={[styles.catText, activeCategory === cat && styles.catTextActive]}>{CATEGORY_LABELS[cat]}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.scroll} contentContainerStyle={{ padding: SIZES.md, gap: 10 }}>
        {items.map(item => {
          const owned = isOwned(item);
          const bought = justBought === item.id;
          return (
            <View key={item.id} style={[styles.itemCard, bought && styles.itemCardBought]}>
              <Text style={styles.itemEmoji}>{item.emoji}</Text>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemDesc}>{item.description}</Text>
                {item.effect && (
                  <View style={styles.effectRow}>
                    {Object.entries(item.effect).map(([key, val]) => (
                      <View key={key} style={styles.effectTag}>
                        <Text style={styles.effectText}>+{val} {key === 'hunger' ? '🍖' : key === 'happiness' ? '😊' : key === 'energy' ? '⚡' : key === 'cleanliness' ? '🚿' : ''}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
              <View style={styles.priceCol}>
                <View style={styles.priceTag}>
                  <Text style={styles.priceText}>🪙 {item.price}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.buyBtn, (owned && item.category === 'decoration') && styles.buyBtnOwned, player.coins < item.price && styles.buyBtnDisabled]}
                  onPress={() => handleBuy(item)}
                  disabled={owned && item.category === 'decoration'}
                >
                  <Text style={styles.buyText}>
                    {bought ? '✓' : (owned && item.category === 'decoration') ? 'Acheté' : 'Acheter'}
                  </Text>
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
  walletBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF9E6', borderRadius: SIZES.radiusFull, paddingHorizontal: 12, paddingVertical: 6, gap: 4, ...SHADOWS.small },
  walletEmoji: { fontSize: 16 },
  walletAmount: { fontSize: 16, fontWeight: '800', color: '#B8860B' },
  catScroll: { maxHeight: 48, marginBottom: SIZES.sm },
  catBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: SIZES.radiusFull, backgroundColor: '#FFF', borderWidth: 1.5, borderColor: COLORS.border },
  catBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  catTextActive: { color: '#FFF' },
  scroll: { flex: 1 },
  itemCard: { backgroundColor: '#FFF', borderRadius: SIZES.radius, padding: SIZES.md, flexDirection: 'row', alignItems: 'center', gap: 12, ...SHADOWS.small },
  itemCardBought: { backgroundColor: '#E0F7E9' },
  itemEmoji: { fontSize: 40, width: 50, textAlign: 'center' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  itemDesc: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  effectRow: { flexDirection: 'row', gap: 4, marginTop: 5, flexWrap: 'wrap' },
  effectTag: { backgroundColor: '#F0F0F0', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  effectText: { fontSize: 11, color: COLORS.text },
  priceCol: { alignItems: 'center', gap: 6 },
  priceTag: { backgroundColor: '#FFF9E6', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  priceText: { fontSize: 13, fontWeight: '700', color: '#B8860B' },
  buyBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusFull, paddingVertical: 8, paddingHorizontal: 14 },
  buyBtnOwned: { backgroundColor: COLORS.accent },
  buyBtnDisabled: { backgroundColor: '#CCC' },
  buyText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
});
