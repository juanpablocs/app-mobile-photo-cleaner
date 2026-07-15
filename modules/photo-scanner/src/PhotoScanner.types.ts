/**
 * Public types for the native `photo-scanner` module.
 * Mirrors the Swift `Record` structs in ios/Scanning — keep in sync manually,
 * the Expo Modules codegen does not generate these from Swift.
 */

export type AlbumSummary = {
  /** Stable PHAssetCollection.localIdentifier */
  id: string;
  title: string;
  assetCount: number;
  /** true for smart albums like "Recents"/"Screenshots", false for user-created albums */
  isSmartAlbum: boolean;
};

export type ScanOptions = {
  /** Restrict the scan to these album ids. Omit/empty to scan the whole library. */
  albumIds?: string[];
  includeExactDuplicates?: boolean;
  includeSimilar?: boolean;
  includeBlurry?: boolean;
  /**
   * Feature-print distance below which two photos are considered similar.
   * Lower = stricter. Typical range 0.1–0.4. Default 0.2.
   */
  similarityThreshold?: number;
  /**
   * Laplacian-variance score below which a photo is considered blurry.
   * Lower = stricter (fewer photos flagged). Default 100.
   */
  blurThreshold?: number;
};

export type DuplicateGroupKind = 'exact' | 'similar';

export type DuplicateGroup = {
  id: string;
  kind: DuplicateGroupKind;
  assetLocalIds: string[];
  /** The asset the coordinator recommends keeping (sharpest / highest resolution / most recent). */
  bestAssetLocalId: string;
  /** Estimated bytes reclaimed if every asset except bestAssetLocalId is deleted. */
  reclaimableBytes: number;
};

export type BlurryAsset = {
  assetLocalId: string;
  /** Laplacian variance score; lower means blurrier. */
  sharpnessScore: number;
};

export type ScanResult = {
  duplicateGroups: DuplicateGroup[];
  blurryAssets: BlurryAsset[];
  scannedCount: number;
};

export type ScanPhase = 'hashing' | 'similarity' | 'blur';

export type ScanProgressEvent = {
  phase: ScanPhase;
  processed: number;
  total: number;
};

export type PhotoScannerModuleEvents = {
  onScanProgress: (event: ScanProgressEvent) => void;
};
