import { NativeModule, requireNativeModule } from 'expo';

import { PhotoLibraryPermissionResponse } from './PhotoScanner.permissions.types';
import {
  AlbumSummary,
  PhotoScannerModuleEvents,
  ScanOptions,
  ScanResult,
} from './PhotoScanner.types';

declare class PhotoScannerModule extends NativeModule<PhotoScannerModuleEvents> {
  getPermissions(): Promise<PhotoLibraryPermissionResponse>;
  requestPermissions(): Promise<PhotoLibraryPermissionResponse>;
  getAlbums(): Promise<AlbumSummary[]>;
  scanAssets(options: ScanOptions): Promise<ScanResult>;
}

export default requireNativeModule<PhotoScannerModule>('PhotoScanner');
