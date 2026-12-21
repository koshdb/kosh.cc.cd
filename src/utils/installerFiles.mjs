// Keep the picker, package directory and release importer on the same required set.
export function installerFiles(version) {
  const prefix = 'Kosh-' + version + '-';
  return {
    dmg: prefix + 'universal.dmg',
    pkg: prefix + 'universal.pkg',
    macArchive: prefix + 'macos-universal.tar.gz',
    x64AppImage: prefix + 'x86_64.AppImage',
    arm64AppImage: prefix + 'aarch64.AppImage',
    deb: prefix + 'amd64.deb',
    rpm: prefix + 'x86_64.rpm',
    x64Msix: prefix + 'x86_64.msix',
    arm64Msix: prefix + 'aarch64.msix',
    chocolatey: 'kosh.' + version + '.nupkg',
    source: prefix + 'source.tar.gz',
    x64Msi: prefix + 'x86_64.msi',
    arm64Msi: prefix + 'aarch64.msi',
    windowsArchive: prefix + 'x86_64-windows.zip',
  };
}

export function validateInstallers(version, sha256, sizes) {
  for (const name of Object.values(installerFiles(version))) {
    if (!/^[a-f0-9]{64}$/.test(sha256[name]) || !Number.isSafeInteger(sizes[name]) || sizes[name] < 1) {
      throw new Error('Missing or invalid release metadata for ' + name);
    }
  }
}
