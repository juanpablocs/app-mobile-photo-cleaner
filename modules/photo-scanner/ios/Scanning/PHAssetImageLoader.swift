import Photos
import UIKit

/// Shared low-res image loading for the Vision (similarity) and Accelerate (blur) passes.
/// Both only need a small raster to work with, so we always request PHImageManager's
/// fast/low-quality delivery instead of decoding full-resolution originals.
enum PHAssetImageLoader {
  static func loadDownscaledCGImage(for asset: PHAsset, maxDimension: CGFloat) async throws -> CGImage {
    let manager = PHImageManager.default()
    let options = PHImageRequestOptions()
    options.isSynchronous = false
    options.deliveryMode = .fastFormat
    options.resizeMode = .fast
    options.isNetworkAccessAllowed = true

    let targetSize = CGSize(width: maxDimension, height: maxDimension)

    return try await withCheckedThrowingContinuation { continuation in
      var didResume = false
      manager.requestImage(
        for: asset,
        targetSize: targetSize,
        contentMode: .aspectFit,
        options: options
      ) { image, info in
        guard !didResume else { return }
        // fastFormat can deliver a degraded preview first, followed by a better one;
        // skip degraded frames so we don't hash/score a blurry placeholder.
        if let isDegraded = info?[PHImageResultIsDegradedKey] as? Bool, isDegraded {
          return
        }
        didResume = true
        if let cgImage = image?.cgImage {
          continuation.resume(returning: cgImage)
        } else if let error = info?[PHImageErrorKey] as? Error {
          continuation.resume(throwing: error)
        } else {
          continuation.resume(throwing: PhotoScannerError.resourceUnavailable(asset.localIdentifier))
        }
      }
    }
  }
}
