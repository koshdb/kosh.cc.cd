import release from './latestRelease.json';

const platforms = [
  ['macOS · Apple silicon', 'aarch64-apple-darwin'],
  ['macOS · Intel', 'x86_64-apple-darwin'],
  ['Windows · x64', 'x86_64-pc-windows-msvc.exe'],
  ['Windows · ARM64', 'aarch64-pc-windows-msvc.exe'],
  ['Linux · x64', 'x86_64-unknown-linux-gnu'],
  ['Linux · ARM64', 'aarch64-unknown-linux-gnu'],
] as const;

export function driverDownloads(family: string) {
  if (!/^[a-z0-9-]+$/.test(family)) return [];
  const hashes: Record<string, string> = release.sha256;
  const sizes: Record<string, number> = release.driverSizes;
  return platforms.flatMap(([label, target]) => {
    const file = `kosh-driver-${family}-${release.version}-${target}`;
    const hash = hashes[file];
    const size = sizes[file];
    if (!/^[a-f0-9]{64}$/.test(hash) || !Number.isSafeInteger(size) || size <= 0) return [];
    const url = `https://github.com/koshdb/kosh/releases/download/v${release.version}/${file}`;
    return [{ label, file, url, hash, size }];
  });
}
