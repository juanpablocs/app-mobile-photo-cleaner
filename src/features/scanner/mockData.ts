import type { DuplicateGroup } from '../../../modules/photo-scanner';

/**
 * Deterministic placeholder data so the UI shell has something believable to render
 * before the native scanner result and backup engine are wired into these screens.
 */

export type CategoryId = 'similars' | 'screenshots' | 'videos' | 'heavies';

export type MockPhotoItem = {
  id: string;
  label: string;
  sizeBytes: number;
  /** Picks a placeholder color, standing in for a real PhotoKit thumbnail. */
  colorSeed: number;
};

export type ReviewGroup = {
  id: string;
  kind: DuplicateGroup['kind'] | 'flat';
  items: MockPhotoItem[];
};

export type CategorySummary = {
  id: CategoryId;
  title: string;
  itemCount: number;
  reclaimableBytes: number;
};

const GB = 1024 ** 3;

function makeItem(seed: number, prefix: string, sizeBytes: number): MockPhotoItem {
  return {
    id: `${prefix}-${seed}`,
    label: `IMG_${2900 + seed}`,
    sizeBytes,
    colorSeed: seed,
  };
}

const similarGroups: ReviewGroup[] = [
  {
    id: 'similar-1',
    kind: 'similar',
    items: [makeItem(1, 'similar-1', 4.9 * 1024 * 1024), makeItem(2, 'similar-1', 4.2 * 1024 * 1024)],
  },
  {
    id: 'similar-2',
    kind: 'exact',
    items: [makeItem(3, 'similar-2', 3.1 * 1024 * 1024), makeItem(4, 'similar-2', 3.1 * 1024 * 1024)],
  },
  {
    id: 'similar-3',
    kind: 'similar',
    items: [
      makeItem(5, 'similar-3', 5.6 * 1024 * 1024),
      makeItem(6, 'similar-3', 5.1 * 1024 * 1024),
      makeItem(7, 'similar-3', 4.8 * 1024 * 1024),
    ],
  },
];

function flatGroups(prefix: string, count: number, avgSizeBytes: number): ReviewGroup[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-${i}`,
    kind: 'flat' as const,
    items: [makeItem(i, prefix, avgSizeBytes * (0.7 + Math.random() * 0.6))],
  }));
}

const screenshotGroups = flatGroups('screenshot', 12, 3.2 * 1024 * 1024);
const videoGroups = flatGroups('video', 8, 180 * 1024 * 1024);
const heavyGroups = flatGroups('heavy', 10, 42 * 1024 * 1024);

const CATEGORY_GROUPS: Record<CategoryId, ReviewGroup[]> = {
  similars: similarGroups,
  screenshots: screenshotGroups,
  videos: videoGroups,
  heavies: heavyGroups,
};

const CATEGORY_TITLES: Record<CategoryId, string> = {
  similars: 'Similares',
  screenshots: 'Capturas',
  videos: 'Videos',
  heavies: 'Pesadas',
};

// Totals shown on the dashboard use rounder, larger numbers than the sample groups above —
// the sample groups are just enough real items to drive the swipe-review screen.
const CATEGORY_TOTALS: Record<CategoryId, { itemCount: number; reclaimableBytes: number }> = {
  similars: { itemCount: 20450, reclaimableBytes: 57.27 * GB },
  screenshots: { itemCount: 450, reclaimableBytes: 9.96 * GB },
  videos: { itemCount: 2964, reclaimableBytes: 46.5 * GB },
  heavies: { itemCount: 21296, reclaimableBytes: 87.89 * GB },
};

export function getCategorySummaries(): CategorySummary[] {
  return (Object.keys(CATEGORY_TITLES) as CategoryId[]).map((id) => ({
    id,
    title: CATEGORY_TITLES[id],
    ...CATEGORY_TOTALS[id],
  }));
}

export function getCategoryGroups(id: CategoryId): ReviewGroup[] {
  return CATEGORY_GROUPS[id];
}

export function getCategoryTitle(id: CategoryId): string {
  return CATEGORY_TITLES[id];
}

export const MOCK_STORAGE = {
  totalBytes: 256 * GB,
  usedBeforeBytes: 239 * GB,
  usedAfterBytes: 29 * GB,
};
