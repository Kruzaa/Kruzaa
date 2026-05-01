export const SHOP_CATEGORIES = ['food', 'toy', 'accessory', 'decoration'];

export const SHOP_ITEMS = [
  // Food
  { id: 'kibble', name: 'Croquettes', category: 'food', price: 10, emoji: '🥣', effect: { hunger: 20 }, description: 'Nourriture de base' },
  { id: 'fish', name: 'Poisson frais', category: 'food', price: 25, emoji: '🐟', effect: { hunger: 40, happiness: 5 }, description: 'Délicieux et nutritif' },
  { id: 'steak', name: 'Steak premium', category: 'food', price: 50, emoji: '🥩', effect: { hunger: 60, happiness: 10, energy: 10 }, description: 'Le repas de luxe' },
  { id: 'cake', name: 'Gâteau d\'anniversaire', category: 'food', price: 80, emoji: '🎂', effect: { hunger: 30, happiness: 40 }, description: 'Pour les grandes occasions' },
  { id: 'treat', name: 'Friandise', category: 'food', price: 15, emoji: '🍖', effect: { hunger: 10, happiness: 15 }, description: 'Petite récompense' },
  { id: 'milk', name: 'Lait chaud', category: 'food', price: 20, emoji: '🥛', effect: { hunger: 20, energy: 15 }, description: 'Réconfortant' },

  // Toys
  { id: 'ball', name: 'Balle', category: 'toy', price: 30, emoji: '⚽', effect: { happiness: 20, energy: -10 }, description: 'Pour jouer et courir' },
  { id: 'yarn', name: 'Pelote de laine', category: 'toy', price: 25, emoji: '🧶', effect: { happiness: 25 }, description: 'Parfait pour les chats' },
  { id: 'rope', name: 'Corde à tirer', category: 'toy', price: 35, emoji: '🪢', effect: { happiness: 30, energy: -15 }, description: 'Jeu de force' },
  { id: 'frisbee', name: 'Frisbee', category: 'toy', price: 40, emoji: '🥏', effect: { happiness: 35, energy: -20 }, description: 'Pour les parcs' },

  // Accessories
  { id: 'hat', name: 'Chapeau rigolo', category: 'accessory', price: 60, emoji: '🎩', effect: { happiness: 5 }, description: 'Style +100', unlock: true },
  { id: 'bow', name: 'Nœud papillon', category: 'accessory', price: 45, emoji: '🎀', effect: { happiness: 5 }, description: 'Trop mignon', unlock: true },
  { id: 'sunglasses', name: 'Lunettes de soleil', category: 'accessory', price: 55, emoji: '😎', effect: { happiness: 8 }, description: 'Cool attitude', unlock: true },
  { id: 'crown', name: 'Couronne royale', category: 'accessory', price: 150, emoji: '👑', effect: { happiness: 15 }, description: 'Pour les rois', unlock: true },
  { id: 'scarf', name: 'Écharpe colorée', category: 'accessory', price: 40, emoji: '🧣', effect: { happiness: 5 }, description: 'Chaleureux', unlock: true },

  // Decorations
  { id: 'bed', name: 'Coussin moelleux', category: 'decoration', price: 80, emoji: '🛏️', effect: { energy: 5 }, description: 'Boost récupération', unlock: true, passive: { energy: 2 } },
  { id: 'fountain', name: 'Fontaine à eau', category: 'decoration', price: 100, emoji: '⛲', effect: { cleanliness: 5 }, description: 'Hydratation constante', unlock: true, passive: { cleanliness: 1 } },
  { id: 'treehouse', name: 'Arbre à chat', category: 'decoration', price: 120, emoji: '🌳', effect: { happiness: 10 }, description: 'Espace de jeu', unlock: true },
  { id: 'aquarium', name: 'Aquarium', category: 'decoration', price: 200, emoji: '🐠', effect: { happiness: 20 }, description: 'Fascination garantie', unlock: true },
];

export const getItemById = (id) => SHOP_ITEMS.find(item => item.id === id);
