import CryptoKit
import Photos

enum DuplicateHasher {
  /// SHA256 hex digest of an asset's primary resource, streamed via PHAssetResourceManager
  /// so we never hold a full-size photo/video file in memory just to hash it.
  static func sha256Hex(for asset: PHAsset) async throws -> String {
    guard let resource = preferredResource(for: asset) else {
      throw PhotoScannerError.resourceUnavailable(asset.localIdentifier)
    }

    var hasher = SHA256()
    let options = PHAssetResourceRequestOptions()
    options.isNetworkAccessAllowed = true

    return try await withCheckedThrowingContinuation { continuation in
      var didResume = false
      PHAssetResourceManager.default().requestData(
        for: resource,
        options: options,
        dataReceivedHandler: { chunk in
          chunk.withUnsafeBytes { rawBuffer in
            hasher.update(bufferPointer: rawBuffer)
          }
        },
        completionHandler: { error in
          guard !didResume else { return }
          didResume = true
          if let error {
            continuation.resume(throwing: error)
          } else {
            let digest = hasher.finalize()
            let hex = digest.map { String(format: "%02x", $0) }.joined()
            continuation.resume(returning: hex)
          }
        }
      )
    }
  }

  private static func preferredResource(for asset: PHAsset) -> PHAssetResource? {
    let resources = PHAssetResource.assetResources(for: asset)
    return resources.first { $0.type == .photo || $0.type == .video } ?? resources.first
  }
}
