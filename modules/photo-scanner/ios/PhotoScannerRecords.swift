import ExpoModulesCore

// Mirrors modules/photo-scanner/src/PhotoScanner.types.ts and
// PhotoScanner.permissions.types.ts — keep both sides in sync manually.

struct PhotoLibraryPermissionResponseRecord: Record {
  @Field var status: String = "notDetermined"
}

struct AlbumSummaryRecord: Record {
  @Field var id: String = ""
  @Field var title: String = ""
  @Field var assetCount: Int = 0
  @Field var isSmartAlbum: Bool = false
}

struct ScanOptionsRecord: Record {
  @Field var albumIds: [String] = []
  @Field var includeExactDuplicates: Bool = true
  @Field var includeSimilar: Bool = true
  @Field var includeBlurry: Bool = true
  @Field var similarityThreshold: Double = 0.2
  @Field var blurThreshold: Double = 100.0
}

struct DuplicateGroupRecord: Record {
  @Field var id: String = ""
  /// "exact" | "similar"
  @Field var kind: String = "exact"
  @Field var assetLocalIds: [String] = []
  @Field var bestAssetLocalId: String = ""
  @Field var reclaimableBytes: Int = 0
}

struct BlurryAssetRecord: Record {
  @Field var assetLocalId: String = ""
  @Field var sharpnessScore: Double = 0
}

struct ScanResultRecord: Record {
  @Field var duplicateGroups: [DuplicateGroupRecord] = []
  @Field var blurryAssets: [BlurryAssetRecord] = []
  @Field var scannedCount: Int = 0
}
