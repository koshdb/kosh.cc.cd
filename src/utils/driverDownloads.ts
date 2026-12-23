import release from './latestRelease.json';
import { driverPlatforms } from './installerFiles.mjs';

export function driverDownloads(family: string) {
  if (!/^[a-z0-9-]+$/.test(family)) return [];
  const hashes: Record<string, string> = release.sha256;
  const sizes: Record<string, number> = release.driverSizes;
  return driverPlatforms.flatMap(([label, target]) => {
    const file = `kosh-driver-${family}-${release.version}-${target}`;
    const hash = hashes[file];
    const size = sizes[file];
    if (!/^[a-f0-9]{64}$/.test(hash) || !Number.isSafeInteger(size) || size <= 0) return [];
    const url = `https://github.com/koshdb/kosh/releases/download/v${release.version}/${file}`;
    return [{ label, file, url, hash, size }];
  });
}
