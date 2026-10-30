import * as fs from 'fs';

/**
 * Returns the path to the yt-dlp binary.
 * Checks for the bundled binary from yt-dlp-exec first (useful for local development on Windows/macOS),
 * and falls back to the system PATH ('yt-dlp') which is used in Docker/Linux production environments.
 */
export function getYtDlpPath(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { YOUTUBE_DL_PATH } = require('yt-dlp-exec/src/constants');
    if (YOUTUBE_DL_PATH && fs.existsSync(YOUTUBE_DL_PATH)) {
      return YOUTUBE_DL_PATH;
    }
  } catch {
    // Fall back to system PATH
  }
  return 'yt-dlp';
}

