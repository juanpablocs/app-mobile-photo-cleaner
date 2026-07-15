import Photos

enum AlbumFetcher {
  /// Smart albums (Recents, Screenshots, Videos, ...) and user-created albums
  /// (including ones like "WhatsApp Images" created by other apps), skipping empty ones.
  static func fetchAlbums() -> [AlbumSummaryRecord] {
    var results: [AlbumSummaryRecord] = []

    results.append(
      contentsOf: albumRecords(
        from: PHAssetCollection.fetchAssetCollections(with: .smartAlbum, subtype: .any, options: nil),
        isSmart: true
      )
    )
    results.append(
      contentsOf: albumRecords(
        from: PHAssetCollection.fetchAssetCollections(with: .album, subtype: .any, options: nil),
        isSmart: false
      )
    )

    return results
  }

  /// Resolves album ids selected from JS back into PHAssetCollections.
  static func resolveCollections(ids: [String]) -> [PHAssetCollection] {
    guard !ids.isEmpty else { return [] }
    let fetchResult = PHAssetCollection.fetchAssetCollections(withLocalIdentifiers: ids, options: nil)
    var collections: [PHAssetCollection] = []
    fetchResult.enumerateObjects { collection, _, _ in collections.append(collection) }
    return collections
  }

  /// All assets (photos + videos) in the given albums, or the whole library when `albumIds`
  /// is empty. De-duplicates assets that belong to more than one of the selected albums.
  static func fetchAssets(albumIds: [String]) -> [PHAsset] {
    let assetOptions = PHFetchOptions()
    assetOptions.sortDescriptors = [NSSortDescriptor(key: "creationDate", ascending: true)]

    if albumIds.isEmpty {
      let fetchResult = PHAsset.fetchAssets(with: assetOptions)
      var assets: [PHAsset] = []
      fetchResult.enumerateObjects { asset, _, _ in assets.append(asset) }
      return assets
    }

    var seenIds = Set<String>()
    var assets: [PHAsset] = []
    for collection in resolveCollections(ids: albumIds) {
      let fetchResult = PHAsset.fetchAssets(in: collection, options: assetOptions)
      fetchResult.enumerateObjects { asset, _, _ in
        if seenIds.insert(asset.localIdentifier).inserted {
          assets.append(asset)
        }
      }
    }
    return assets
  }

  /// PHFetchResult.enumerateObjects's block is imported as @escaping, so it can't capture an
  /// `inout` parameter directly — accumulate into a local array and return it instead.
  private static func albumRecords(
    from fetchResult: PHFetchResult<PHAssetCollection>,
    isSmart: Bool
  ) -> [AlbumSummaryRecord] {
    var results: [AlbumSummaryRecord] = []
    fetchResult.enumerateObjects { collection, _, _ in
      let assetCount = PHAsset.fetchAssets(in: collection, options: nil).count
      guard assetCount > 0 else { return }

      var record = AlbumSummaryRecord()
      record.id = collection.localIdentifier
      record.title = collection.localizedTitle ?? "Untitled"
      record.assetCount = assetCount
      record.isSmartAlbum = isSmart
      results.append(record)
    }
    return results
  }
}
