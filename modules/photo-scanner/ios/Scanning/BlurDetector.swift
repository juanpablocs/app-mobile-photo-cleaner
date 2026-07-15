import Accelerate
import Photos

/// Classic "variance of the Laplacian" sharpness metric: convolve a grayscale image with a
/// Laplacian kernel and measure how spread out the response is. Sharp edges produce large
/// positive/negative responses (high variance); flat, blurry regions stay near zero.
enum BlurDetector {
  private static let targetDimension: CGFloat = 256

  private static let laplacianKernel: [Float] = [
    0, 1, 0,
    1, -4, 1,
    0, 1, 0,
  ]

  static func sharpnessScore(for asset: PHAsset) async throws -> Double {
    let cgImage = try await PHAssetImageLoader.loadDownscaledCGImage(for: asset, maxDimension: targetDimension)
    return try laplacianVariance(of: cgImage)
  }

  private static func laplacianVariance(of cgImage: CGImage) throws -> Double {
    var grayFormat = vImage_CGImageFormat(
      bitsPerComponent: 8,
      bitsPerPixel: 8,
      colorSpace: Unmanaged.passRetained(CGColorSpaceCreateDeviceGray()),
      bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.none.rawValue),
      version: 0,
      decode: nil,
      renderingIntent: .defaultIntent
    )

    var grayBuffer = vImage_Buffer()
    defer { free(grayBuffer.data) }
    var error = vImageBuffer_InitWithCGImage(&grayBuffer, &grayFormat, nil, cgImage, vImage_Flags(kvImageNoFlags))
    guard error == kvImageNoError else {
      throw PhotoScannerError.resourceUnavailable("blur-init-\(error)")
    }

    // Convert to float32 before convolving so the negative Laplacian response isn't
    // clamped to 0 (which an 8-bit convolution would do and would understate variance).
    var floatBuffer = vImage_Buffer()
    defer { free(floatBuffer.data) }
    error = vImageBuffer_Init(&floatBuffer, grayBuffer.height, grayBuffer.width, 32, vImage_Flags(kvImageNoFlags))
    guard error == kvImageNoError else {
      throw PhotoScannerError.resourceUnavailable("blur-alloc-float-\(error)")
    }
    _ = vImageConvert_Planar8toPlanarF(&grayBuffer, &floatBuffer, 255, 0, vImage_Flags(kvImageNoFlags))

    var laplacianBuffer = vImage_Buffer()
    defer { free(laplacianBuffer.data) }
    error = vImageBuffer_Init(&laplacianBuffer, floatBuffer.height, floatBuffer.width, 32, vImage_Flags(kvImageNoFlags))
    guard error == kvImageNoError else {
      throw PhotoScannerError.resourceUnavailable("blur-alloc-out-\(error)")
    }

    error = vImageConvolve_PlanarF(
      &floatBuffer,
      &laplacianBuffer,
      nil,
      0, 0,
      laplacianKernel,
      3, 3,
      0,
      vImage_Flags(kvImageEdgeExtend)
    )
    guard error == kvImageNoError else {
      throw PhotoScannerError.resourceUnavailable("blur-convolve-\(error)")
    }

    let width = Int(laplacianBuffer.width)
    let height = Int(laplacianBuffer.height)
    guard width > 0, height > 0 else { return 0 }

    let floatsPerRow = laplacianBuffer.rowBytes / MemoryLayout<Float>.stride
    let base = laplacianBuffer.data.bindMemory(to: Float.self, capacity: floatsPerRow * height)

    var sum: Double = 0
    var sumSquares: Double = 0
    for y in 0..<height {
      let row = base + y * floatsPerRow
      for x in 0..<width {
        let value = Double(row[x])
        sum += value
        sumSquares += value * value
      }
    }

    let pixelCount = Double(width * height)
    let mean = sum / pixelCount
    return (sumSquares / pixelCount) - (mean * mean)
  }
}
