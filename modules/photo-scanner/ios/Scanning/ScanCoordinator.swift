import Photos
import Vision

enum ScanPhase: String {
  case hashing
  case similarity
  case blur
}

/// Runs the hashing / similarity / blur passes over the selected library slice, reporting
/// progress through `onProgress` and returning grouped results ready to hand back to JS.
final class ScanCoordinator {
  private let maxConcurrency = 4
  private let similarityBucketWindow: TimeInterval = 120 // seconds
  private let onProgress: (ScanPhase, Int, Int) -> Void

  init(onProgress: @escaping (ScanPhase, Int, Int) -> Void) {
    self.onProgress = onProgress
  }

  func run(options: ScanOptionsRecord) async throws -> ScanResultRecord {
    let assets = AlbumFetcher.fetchAssets(albumIds: options.albumIds)
    let imageAssets = assets.filter { $0.mediaType == .image }

    var duplicateGroups: [DuplicateGroupRecord] = []

    if options.includeExactDuplicates, !assets.isEmpty {
      duplicateGroups.append(contentsOf: try await findExactDuplicateGroups(assets))
    }

    if options.includeSimilar, imageAssets.count > 1 {
      let threshold = Float(options.similarityThreshold)
      duplicateGroups.append(contentsOf: try await findSimilarGroups(imageAssets, threshold: threshold))
    }

    var blurryAssets: [BlurryAssetRecord] = []
    if options.includeBlurry, !imageAssets.isEmpty {
      blurryAssets = await findBlurryAssets(imageAssets, threshold: options.blurThreshold)
    }

    var result = ScanResultRecord()
    result.duplicateGroups = duplicateGroups
    result.blurryAssets = blurryAssets
    result.scannedCount = assets.count
    return result
  }

  // MARK: - Exact duplicates

  private func findExactDuplicateGroups(_ assets: [PHAsset]) async throws -> [DuplicateGroupRecord] {
    let hashes = await mapBounded(assets, phase: .hashing) { asset in
      try? await DuplicateHasher.sha256Hex(for: asset)
    }

    var byHash: [String: [PHAsset]] = [:]
    for (asset, hash) in zip(assets, hashes) {
      guard let hash else { continue }
      byHash[hash, default: []].append(asset)
    }

    return byHash.values
      .filter { $0.count > 1 }
      .map { makeGroup(kind: "exact", assets: $0) }
  }

  // MARK: - Similar photos

  private func findSimilarGroups(_ assets: [PHAsset], threshold: Float) async throws -> [DuplicateGroupRecord] {
    var groups: [DuplicateGroupRecord] = []

    for bucket in bucketByCreationDate(assets) where bucket.count > 1 {
      let prints = await mapBounded(bucket, phase: .similarity) { asset -> VNFeaturePrintObservationBox? in
        guard let observation = try? await SimilarityScanner.featurePrint(for: asset) else { return nil }
        return VNFeaturePrintObservationBox(observation)
      }

      var byId: [String: VNFeaturePrintObservationBox] = [:]
      for (asset, box) in zip(bucket, prints) {
        guard let box else { continue }
        byId[asset.localIdentifier] = box
      }

      let clusters = cluster(ids: Array(byId.keys)) { idA, idB in
        guard let a = byId[idA]?.value, let b = byId[idB]?.value else { return false }
        let distance = (try? SimilarityScanner.distance(a, b)) ?? .greatestFiniteMagnitude
        return distance < threshold
      }

      let assetsById = Dictionary(uniqueKeysWithValues: bucket.map { ($0.localIdentifier, $0) })
      for clusterIds in clusters where clusterIds.count > 1 {
        let clusterAssets = clusterIds.compactMap { assetsById[$0] }
        groups.append(makeGroup(kind: "similar", assets: clusterAssets))
      }
    }

    return groups
  }

  /// Buckets assets by proximity in time so similarity comparisons stay near-O(n) instead of
  /// O(n^2) across the whole library — near-duplicates are almost always shot seconds apart.
  private func bucketByCreationDate(_ assets: [PHAsset]) -> [[PHAsset]] {
    let sorted = assets.sorted { ($0.creationDate ?? .distantPast) < ($1.creationDate ?? .distantPast) }
    var buckets: [[PHAsset]] = []
    var current: [PHAsset] = []
    var bucketStart: Date?

    for asset in sorted {
      let date = asset.creationDate ?? .distantPast
      if let start = bucketStart, date.timeIntervalSince(start) > similarityBucketWindow {
        buckets.append(current)
        current = []
      }
      if current.isEmpty {
        bucketStart = date
      }
      current.append(asset)
    }
    if !current.isEmpty { buckets.append(current) }
    return buckets
  }

  // MARK: - Blurry photos

  private func findBlurryAssets(_ assets: [PHAsset], threshold: Double) async -> [BlurryAssetRecord] {
    let scores = await mapBounded(assets, phase: .blur) { asset in
      try? await BlurDetector.sharpnessScore(for: asset)
    }

    var results: [BlurryAssetRecord] = []
    for (asset, score) in zip(assets, scores) {
      guard let score, score < threshold else { continue }
      var record = BlurryAssetRecord()
      record.assetLocalId = asset.localIdentifier
      record.sharpnessScore = score
      results.append(record)
    }
    return results
  }

  // MARK: - Shared helpers

  private func makeGroup(kind: String, assets: [PHAsset]) -> DuplicateGroupRecord {
    let best = pickBest(assets)
    var record = DuplicateGroupRecord()
    record.id = UUID().uuidString
    record.kind = kind
    record.assetLocalIds = assets.map { $0.localIdentifier }
    record.bestAssetLocalId = best.localIdentifier
    record.reclaimableBytes = assets
      .filter { $0.localIdentifier != best.localIdentifier }
      .reduce(0) { $0 + estimatedSize(of: $1) }
    return record
  }

  /// Prefers higher resolution (a reasonable proxy for "not the compressed re-share"),
  /// breaking ties with the more recently created asset.
  private func pickBest(_ assets: [PHAsset]) -> PHAsset {
    assets.max { a, b in qualityScore(a) < qualityScore(b) } ?? assets[0]
  }

  private func qualityScore(_ asset: PHAsset) -> Double {
    let resolution = Double(asset.pixelWidth) * Double(asset.pixelHeight)
    let recency = (asset.creationDate ?? .distantPast).timeIntervalSince1970
    return resolution * 1_000_000 + recency
  }

  private func estimatedSize(of asset: PHAsset) -> Int {
    let resources = PHAssetResource.assetResources(for: asset)
    if let known = resources.compactMap({ $0.value(forKey: "fileSize") as? Int64 }).first {
      return Int(known)
    }
    // No public PhotoKit API exposes file size; fall back to a rough estimate.
    return asset.pixelWidth * asset.pixelHeight * 3 / 8
  }

  /// Union-find clustering over `ids`, connecting any pair for which `areSimilar` is true.
  /// Similarity isn't strictly transitive, but chaining near-duplicate bursts this way
  /// matches how users actually think about "these are all basically the same shot".
  private func cluster(ids: [String], areSimilar: (String, String) -> Bool) -> [[String]] {
    var parent: [String: String] = [:]
    func find(_ id: String) -> String {
      if parent[id] == nil { parent[id] = id }
      var root = id
      while parent[root] != root { root = parent[root]! }
      parent[id] = root
      return root
    }
    func union(_ a: String, _ b: String) {
      let ra = find(a), rb = find(b)
      if ra != rb { parent[ra] = rb }
    }

    for i in 0..<ids.count {
      for j in (i + 1)..<ids.count {
        if areSimilar(ids[i], ids[j]) {
          union(ids[i], ids[j])
        }
      }
    }

    var groups: [String: [String]] = [:]
    for id in ids {
      groups[find(id), default: []].append(id)
    }
    return Array(groups.values)
  }

  /// Bounded-concurrency map with progress callbacks, used by every phase so we never decode
  /// more than a handful of full-size images at once.
  private func mapBounded<T, R>(
    _ items: [T],
    phase: ScanPhase,
    transform: @escaping (T) async -> R
  ) async -> [R] {
    guard !items.isEmpty else { return [] }

    var results = [R?](repeating: nil, count: items.count)
    var nextIndex = 0
    var completed = 0
    let total = items.count
    let onProgress = self.onProgress

    await withTaskGroup(of: (Int, R).self) { group in
      func addNext() {
        guard nextIndex < items.count else { return }
        let index = nextIndex
        let item = items[index]
        nextIndex += 1
        group.addTask {
          (index, await transform(item))
        }
      }

      for _ in 0..<min(maxConcurrency, items.count) {
        addNext()
      }

      for await (index, value) in group {
        results[index] = value
        completed += 1
        onProgress(phase, completed, total)
        addNext()
      }
    }

    return results.map { $0! }
  }
}

/// VNFeaturePrintObservation isn't Sendable; box it so it can cross the TaskGroup boundary
/// without the compiler flagging every call site.
private final class VNFeaturePrintObservationBox: @unchecked Sendable {
  let value: VNFeaturePrintObservation
  init(_ value: VNFeaturePrintObservation) {
    self.value = value
  }
}
