// Keep the picker, package directory and release importer on the same required set.
export function includedFamily(version) {
  return /^0\.6\.[0-3]$/.test(version) ? 'mysql' : 'sqlite';
}

export function installerFiles(version) {
  const prefix = 'Kosh-' + version + '-';
  return {
    dmg: prefix + 'universal.dmg',
    pkg: prefix + 'universal.pkg',
    macArchive: prefix + 'macos-universal.tar.gz',
    x64AppImage: prefix + 'x86_64.AppImage',
    arm64AppImage: prefix + 'aarch64.AppImage',
    deb: prefix + 'amd64.deb',
    arm64Deb: prefix + 'arm64.deb',
    rpm: prefix + 'x86_64.rpm',
    arm64Rpm: prefix + 'aarch64.rpm',
    x64Msix: prefix + 'x86_64.msix',
    arm64Msix: prefix + 'aarch64.msix',
    chocolatey: 'kosh.' + version + '.nupkg',
    source: prefix + 'source.tar.gz',
    x64Msi: prefix + 'x86_64.msi',
    arm64Msi: prefix + 'aarch64.msi',
    windowsArchive: prefix + 'x86_64-windows.zip',
    arm64WindowsArchive: prefix + 'aarch64-windows.zip',
  };
}

export function validateInstallers(version, sha256, sizes) {
  const names = Object.values(installerFiles(version));
  if (includedFamily(version) === 'sqlite') {
    names.push('Kosh-' + version + '-x86_64.flatpak', 'Kosh-' + version + '-aarch64.flatpak');
  }
  for (const name of names) {
    if (!/^[a-f0-9]{64}$/.test(sha256[name]) || !Number.isSafeInteger(sizes[name]) || sizes[name] < 1) {
      throw new Error('Missing or invalid release metadata for ' + name);
    }
  }
}

export const driverPlatforms = [
  ['macOS · Apple silicon', 'aarch64-apple-darwin'],
  ['macOS · Intel', 'x86_64-apple-darwin'],
  ['Windows · x64', 'x86_64-pc-windows-msvc.exe'],
  ['Windows · ARM64', 'aarch64-pc-windows-msvc.exe'],
  ['Linux · x64', 'x86_64-unknown-linux-gnu'],
  ['Linux · ARM64', 'aarch64-unknown-linux-gnu'],
];

// The registry may list sources before the release has all six binaries.
export const services = { rabbitmq: 'RabbitMQ', jenkins: 'Jenkins', kubernetes: 'Kubernetes' };

export function driversForRelease(version, drivers) {
  const supported = drivers.filter(driver => !Object.hasOwn(services, driver.family));
  if (/^0\.6\.[0-4]$/.test(version)) return supported;
  for (const [id, name] of Object.entries(services)) {
    supported.push({ id, name, family: id, icon: id });
  }
  return supported;
}

export function validateDrivers(version, drivers, sha256, driverSizes) {
  const families = new Set(driversForRelease(version, drivers).map(driver => driver.family));
  if (!families.delete(includedFamily(version))) throw new Error('Missing included driver');
  if (version === '0.6.2') families.delete('s3');
  else if (!families.has('s3')) throw new Error('Missing S3 catalog entry');

  const files = new Set();
  for (const family of families) {
    for (const [, target] of driverPlatforms) {
      const name = 'kosh-driver-' + family + '-' + version + '-' + target;
      files.add(name);
      if (!/^[a-f0-9]{64}$/.test(sha256[name]) || !Number.isSafeInteger(driverSizes[name]) || driverSizes[name] < 1) {
        throw new Error('Missing or invalid driver metadata for ' + name);
      }
    }
  }
  for (const name of Object.keys(driverSizes)) {
    if (!files.has(name)) throw new Error('Unexpected driver ' + name);
  }
  for (const [, target] of driverPlatforms) {
    const name = 'kosh-drivers-' + version + '-' + target.replace(/\.exe$/, '') + '.json';
    if (!/^[a-f0-9]{64}$/.test(sha256[name])) throw new Error('Missing or invalid driver index ' + name);
    files.add(name);
  }
  for (const name of Object.keys(sha256)) {
    if (/^kosh-drivers?-/.test(name) && !files.has(name)) throw new Error('Unexpected driver ' + name);
  }
}
