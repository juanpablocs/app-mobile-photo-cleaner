import ExpoModulesCore
import Photos

public class PhotoScannerModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PhotoScanner")

    Events("onScanProgress")

    AsyncFunction("getPermissions") { () -> PhotoLibraryPermissionResponseRecord in
      self.permissionResponse(for: PHPhotoLibrary.authorizationStatus(for: .readWrite))
    }

    AsyncFunction("requestPermissions") { () async -> PhotoLibraryPermissionResponseRecord in
      let status = await PHPhotoLibrary.requestAuthorization(for: .readWrite)
      return self.permissionResponse(for: status)
    }

    AsyncFunction("getAlbums") { () throws -> [AlbumSummaryRecord] in
      try self.ensureAuthorized()
      return AlbumFetcher.fetchAlbums()
    }

    AsyncFunction("scanAssets") { (options: ScanOptionsRecord) async throws -> ScanResultRecord in
      try self.ensureAuthorized()

      let coordinator = ScanCoordinator { [weak self] phase, processed, total in
        self?.sendEvent("onScanProgress", [
          "phase": phase.rawValue,
          "processed": processed,
          "total": total,
        ])
      }
      return try await coordinator.run(options: options)
    }
  }

  private func ensureAuthorized() throws {
    let status = PHPhotoLibrary.authorizationStatus(for: .readWrite)
    guard status == .authorized || status == .limited else {
      throw PhotoScannerError.permissionDenied
    }
  }

  private func permissionResponse(for status: PHAuthorizationStatus) -> PhotoLibraryPermissionResponseRecord {
    var record = PhotoLibraryPermissionResponseRecord()
    switch status {
    case .authorized:
      record.status = "granted"
    case .limited:
      record.status = "limited"
    case .denied, .restricted:
      record.status = "denied"
    case .notDetermined:
      record.status = "notDetermined"
    @unknown default:
      record.status = "notDetermined"
    }
    return record
  }
}
