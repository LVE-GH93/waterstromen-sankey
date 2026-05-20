import type { CategoryDef, WaterCategory } from '../types';

export const CATEGORIES: Record<WaterCategory, CategoryDef> = {
  bron: {
    label: 'Bronnen',
    color: '#0369a1',
    icon: '💧',
    description: 'Waterbronnen zoals regen, grondwater en rivierwater',
  },
  hemelwater: {
    label: 'Hemelwater',
    color: '#818cf8',
    icon: '🌧️',
    description: 'Neerslag en regenwater',
  },
  grondwater: {
    label: 'Grondwater',
    color: '#0891b2',
    icon: '⬇️',
    description: 'Grondwater en kwelwater',
  },
  oppervlaktewater: {
    label: 'Oppervlaktewater',
    color: '#38bdf8',
    icon: '🌊',
    description: 'Rivieren, kanalen, meren en plassen',
  },
  drinkwater: {
    label: 'Drinkwater',
    color: '#06b6d4',
    icon: '🚰',
    description: 'Drinkwater en leidingwater',
  },
  industriewater: {
    label: 'Industriewater',
    color: '#a78bfa',
    icon: '🏭',
    description: 'Proceswater voor industrie',
  },
  afvalwater: {
    label: 'Afvalwater',
    color: '#78716c',
    icon: '🔵',
    description: 'Huishoudelijk en industrieel afvalwater',
  },
  riool: {
    label: 'Rioolstelsel',
    color: '#92400e',
    icon: '🔩',
    description: 'Rioolstelsel en gemengde stromen',
  },
  zuivering: {
    label: 'Zuivering',
    color: '#16a34a',
    icon: '♻️',
    description: 'Zuiveringsinstallaties en processtromen',
  },
  hergebruik: {
    label: 'Hergebruik',
    color: '#0d9488',
    icon: '🔄',
    description: 'Waterhergebruik en terugwinning',
  },
  verlies: {
    label: 'Verliesstromen',
    color: '#ea580c',
    icon: '💨',
    description: 'Verdamping, overstort en lozing',
  },
  slib: {
    label: 'Slibstromen',
    color: '#854d0e',
    icon: '🟤',
    description: 'Slibverwerking en biogas',
  },
  overig: {
    label: 'Overig',
    color: '#6b7280',
    icon: '⭕',
    description: 'Overige waterstromen',
  },
};

export const CATEGORY_ORDER: WaterCategory[] = [
  'hemelwater',
  'grondwater',
  'oppervlaktewater',
  'bron',
  'drinkwater',
  'industriewater',
  'afvalwater',
  'riool',
  'zuivering',
  'hergebruik',
  'slib',
  'verlies',
  'overig',
];
