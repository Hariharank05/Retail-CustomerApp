import type { CutType } from '@/types';

export interface CutTypeOption {
  id: CutType;
  label: string;
  emoji: string;
  fee: number;
}

export const CUT_TYPE_OPTIONS: CutTypeOption[] = [
  { id: 'small_pieces', label: 'Small Pieces', emoji: '\uD83D\uDD2A', fee: 10 },
  { id: 'slices', label: 'Slices', emoji: '\uD83E\uDD52', fee: 10 },
  { id: 'cubes', label: 'Cubes', emoji: '\uD83E\uDDCA', fee: 15 },
  { id: 'long_cuts', label: 'Long Cuts', emoji: '\uD83E\uDD55', fee: 10 },
  { id: 'grated', label: 'Grated', emoji: '\uD83E\uDDC0', fee: 20 },
];

export const CUTTABLE_CATEGORIES = ['Vegetables', 'Fruits'];

export function getCutFee(cutType?: CutType): number {
  if (!cutType) return 0;
  return CUT_TYPE_OPTIONS.find(c => c.id === cutType)?.fee ?? 0;
}

export function getCutLabel(cutType?: CutType): string {
  if (!cutType) return '';
  const option = CUT_TYPE_OPTIONS.find(c => c.id === cutType);
  return option ? `${option.emoji} ${option.label}` : '';
}
