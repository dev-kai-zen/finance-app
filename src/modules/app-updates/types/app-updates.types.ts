export type AppUpdateStatus =
  | "idle"
  | "checking"
  | "available"
  | "downloading"
  | "downloaded"
  | "failed";

export interface AppUpdateCheckResult {
  shouldUpdate: boolean;
  /**
   * Store version string reported by the underlying update library.
   * On Android this is Play Core's numeric `availableVersionCode` string (e.g. "23"),
   * not a human-readable `versionName`.
   */
  storeVersion?: string;
  isImmediate?: boolean;
  isFlexible?: boolean;
}

export interface AppUpdateDownloadProgress {
  bytesDownloaded: number;
  totalBytesToDownload: number;
}

