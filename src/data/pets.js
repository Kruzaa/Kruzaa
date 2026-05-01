export const PET_TYPES = {
  DOG: 'dog',
  CAT: 'cat',
};

export const BREEDS = {
  dog: [
    { id: 'golden', name: 'Golden Retriever', emoji: '🐕', color: '#F4A460', trait: 'Très affectueux et joueur' },
    { id: 'husky', name: 'Husky', emoji: '🐺', color: '#708090', trait: 'Énergique et aventurier' },
    { id: 'poodle', name: 'Caniche', emoji: '🐩', color: '#DDA0DD', trait: 'Intelligent et élégant' },
    { id: 'bulldog', name: 'Bouledogue', emoji: '🐶', color: '#CD853F', trait: 'Calme et loyal' },
    { id: 'shiba', name: 'Shiba Inu', emoji: '🦊', color: '#D2691E', trait: 'Indépendant et fier' },
    { id: 'dalmatian', name: 'Dalmatien', emoji: '🐾', color: '#F5F5DC', trait: 'Actif et curieux' },
  ],
  cat: [
    { id: 'persian', name: 'Persan', emoji: '🐱', color: '#FFF8DC', trait: 'Calme et gracieux' },
    { id: 'siamese', name: 'Siamois', emoji: '😸', color: '#F5DEB3', trait: 'Bavard et sociable' },
    { id: 'bengal', name: 'Bengal', emoji: '🐯', color: '#DAA520', trait: 'Sauvage et curieux' },
    { id: 'mainecoon', name: 'Maine Coon', emoji: '🦁', color: '#8B4513', trait: 'Gentil géant' },
    { id: 'blackcat', name: 'Chat Noir', emoji: '🐈‍⬛', color: '#2F2F2F', trait: 'Mystérieux et agile' },
    { id: 'ragdoll', name: 'Ragdoll', emoji: '😺', color: '#B0C4DE', trait: 'Doux et posé' },
  ],
};

export const PERSONALITIES = [
  {
    id: 'playful',
    name: 'Joueur',
    emoji: '🎾',
    description: 'Adore jouer et toujours de bonne humeur',
    bonus: { happiness: 1.2, energy: 0.9 },
    color: '#FFD93D',
  },
  {
    id: 'lazy',
    name: 'Paresseux',
    emoji: '😴',
    description: 'Préfère dormir et économise l\'énergie',
    bonus: { energy: 1.3, hunger: 0.8 },
    color: '#A29BFE',
  },
  {
    id: 'aggressive',
    name: 'Fougueux',
    emoji: '⚡',
    description: 'Intense et passionné, gagne plus de XP',
    bonus: { xp: 1.3, happiness: 0.9 },
    color: '#FF4757',
  },
  {
    id: 'loyal',
    name: 'Loyal',
    emoji: '💖',
    description: 'Très attaché, le lien se renforce plus vite',
    bonus: { bond: 1.4, cleanliness: 1.1 },
    color: '#FF6B9D',
  },
];

export const EVOLUTION_STAGES = [
  { stage: 'baby', name: 'Bébé', minLevel: 1, maxLevel: 5, sizeMultiplier: 0.6, emoji: '🥚' },
  { stage: 'child', name: 'Enfant', minLevel: 6, maxLevel: 15, sizeMultiplier: 0.8, emoji: '🌱' },
  { stage: 'teen', name: 'Adolescent', minLevel: 16, maxLevel: 30, sizeMultiplier: 1.0, emoji: '⭐' },
  { stage: 'adult', name: 'Adulte', minLevel: 31, maxLevel: 50, sizeMultiplier: 1.2, emoji: '👑' },
  { stage: 'elder', name: 'Vétéran', minLevel: 51, maxLevel: 999, sizeMultiplier: 1.3, emoji: '🏆' },
];

export const getEvolutionStage = (level) => {
  return EVOLUTION_STAGES.find(s => level >= s.minLevel && level <= s.maxLevel) || EVOLUTION_STAGES[0];
};

export const XP_PER_LEVEL = (level) => Math.floor(100 * Math.pow(1.5, level - 1));
