import Photos
import Vision

enum SimilarityScanner {
  /// 224px is plenty for VNGenerateImageFeaturePrintRequest — it downsamples internally anyway.
  private static let targetDimension: CGFloat = 224

  static func featurePrint(for asset: PHAsset) async throws -> VNFeaturePrintObservation {
    let cgImage = try await PHAssetImageLoader.loadDownscaledCGImage(for: asset, maxDimension: targetDimension)

    let request = VNGenerateImageFeaturePrintRequest()
    let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
    try handler.perform([request])

    guard let observation = request.results?.first as? VNFeaturePrintObservation else {
      throw PhotoScannerError.resourceUnavailable(asset.localIdentifier)
    }
    return observation
  }

  /// Lower is more similar. Typical near-duplicate bursts land well under 0.3.
  static func distance(_ a: VNFeaturePrintObservation, _ b: VNFeaturePrintObservation) throws -> Float {
    var distance: Float = 0
    try a.computeDistance(&distance, to: b)
    return distance
  }
}
