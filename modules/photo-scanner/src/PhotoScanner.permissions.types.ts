export type PhotoLibraryPermissionStatus = 'granted' | 'limited' | 'denied' | 'notDetermined';

export type PhotoLibraryPermissionResponse = {
  status: PhotoLibraryPermissionStatus;
};
