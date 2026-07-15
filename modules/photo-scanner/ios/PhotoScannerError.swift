import Foundation

/// Thrown from AsyncFunction closures; ExpoModulesCore converts any thrown Error into a
/// rejected JS promise using `errorDescription` as the message.
enum PhotoScannerError: LocalizedError {
  case permissionDenied
  case albumNotFound(String)
  case resourceUnavailable(String)

  var errorDescription: String? {
    switch self {
    case .permissionDenied:
      return "Photo library access was not granted (readWrite authorization required)."
    case .albumNotFound(let id):
      return "Album with id \(id) could not be resolved."
    case .resourceUnavailable(let context):
      return "Could not read the requested photo library resource: \(context)."
    }
  }
}
