import { includedFamily, installerFiles } from './installerFiles.mjs';
import release from './latestRelease.json';

export type TargetOS = 'macos' | 'linux' | 'windows';
export type TargetArch = 'arm64' | 'x64';

export interface DetectedEnvironment {
  os: TargetOS;
  arch: TargetArch;
  osLabel: string;
  archLabel: string;
  detected: boolean;
}

export interface DownloadArtifact {
  id: string;
  os: TargetOS;
  arch: TargetArch;
  format: string;
  filename: string;
  sizeMb: string;
  gpuBackend: string;
  minOsVersion: string;
  sha256: string;
  downloadPath: string;
  primary: boolean;
}

export interface PackageCommand {
  id: string;
  label: string;
  command: string;
  note: string;
  registryUrl?: string;
  registryLabel?: string;
  status?: 'Live' | 'Submitted' | 'PR Open' | 'Manifest Verified';
}

export interface PlatformRelease {
  os: TargetOS;
  name: string;
  gpuApi: string;
  windowing: string;
  artifacts: DownloadArtifact[];
  packageManagers: PackageCommand[];
}

export const RELEASE_VERSION = release.version;
export const INCLUDED_FAMILY = includedFamily(RELEASE_VERSION);
export const includedMessage = (version: string) => includedFamily(version) === 'sqlite'
  ? 'SQLite is ready offline.'
  : 'MySQL and MariaDB are ready on first launch.';
export const INCLUDED_MESSAGE = includedMessage(RELEASE_VERSION);
export const RELEASE_TAG = `v${RELEASE_VERSION}`;
export const GITHUB_REPO_URL = 'https://github.com/koshdb/kosh';
export const GITHUB_RELEASE_URL = `${GITHUB_REPO_URL}/releases/tag/${RELEASE_TAG}`;
export const RELEASE_BASE_URL = `${GITHUB_REPO_URL}/releases/download/${RELEASE_TAG}`;
export const SHA256SUMS_URL = `${RELEASE_BASE_URL}/SHA256SUMS.txt`;

export const CARGO_INSTALL = `cargo install --git ${GITHUB_REPO_URL} --tag ${RELEASE_TAG} desktop-application --locked --features bundled`;
const files = installerFiles(RELEASE_VERSION);

export function installerCommand(id: 'deb' | 'rpm' | 'msi', arch: TargetArch): PackageCommand & { registryUrl: string } {
  const arm = arch === 'arm64';
  const names = {
    deb: arm ? files.arm64Deb : files.deb,
    rpm: arm ? files.arm64Rpm : files.rpm,
    msi: arm ? files.arm64Msi : files.x64Msi,
  };
  const filename = names[id];
  const registryUrl = `${RELEASE_BASE_URL}/${filename}`;
  const common = { id, registryUrl, registryLabel: `Download .${id}`, status: 'Live' as const };
  if (id === 'msi') {
    return {
      ...common, label: 'PowerShell (.msi)', command: `curl.exe -fsSLO ${registryUrl}`,
      note: `Download the ${arm ? 'ARM64' : 'x64'} MSI from GitHub Releases.`,
    };
  }
  return {
    ...common, label: id === 'deb' ? 'Debian / Ubuntu' : 'Fedora / RHEL',
    command: `curl -fsSLO ${registryUrl} && sudo ${id === 'deb' ? 'apt' : 'dnf'} install ./${filename}`,
    note: `Download and install the ${arm ? 'ARM64' : 'x86_64'} package.`,
  };
}

export function getPackageManagers(os: TargetOS, arch: TargetArch) {
  const options = RELEASE_CATALOG[os].packageManagers;
  if (arch === 'x64') return options;
  const armFlatpak = os === 'linux' ? standaloneFlatpak('arm64') : undefined;
  const available = options.filter(item => item.id !== 'flatpak-x64');
  if (armFlatpak) available.unshift(armFlatpak);
  return available.map(item =>
    item.id === 'deb' || item.id === 'rpm' || item.id === 'msi'
      ? installerCommand(item.id, arch)
      : item,
  );
}

export const flatpakName = `Kosh-${RELEASE_VERSION}-x86_64.flatpak`;
function standaloneFlatpak(arch: TargetArch): PackageCommand | undefined {
  const file = arch === 'x64' ? flatpakName : `Kosh-${RELEASE_VERSION}-aarch64.flatpak`;
  const hash = (release.sha256 as Record<string, string>)[file];
  if (!/^[a-f0-9]{64}$/.test(hash)) return undefined;
  const url = `${RELEASE_BASE_URL}/${file}`;
  return {
    id: `flatpak-${arch}`, label: `Flatpak (${arch})`, status: 'Live',
    registryUrl: url, registryLabel: 'Download .flatpak',
    command: `curl -fsSLO ${url} && echo "${hash}  ${file}" | sha256sum -c - && flatpak install --user ./${file}`,
    note: 'Standalone bundle. Install a new bundle to update. The Flathub listing is closed.',
  };
}
export const flatpakDownload = standaloneFlatpak('x64');
// Kosh 0.6.3 added the Flatpak after the checksum list was published.
const flatpakSidecar = flatpakName + '.sha256';
export const flatpakChecksumUrl = RELEASE_BASE_URL + '/' +
  (Object.hasOwn(release.sha256, flatpakSidecar) ? flatpakSidecar : 'SHA256SUMS.txt');

const flatpakRevision = '30af336287ae5248099882327e82f0a52e2e8b87';
export const FLATPAK_RECIPE = {
  version: '0.6.4',
  url: `${GITHUB_REPO_URL}/tree/${flatpakRevision}/packaging/linux/flatpak`,
  command: [
    `git clone --filter=blob:none --no-checkout ${GITHUB_REPO_URL}.git kosh-flatpak`,
    'cd kosh-flatpak',
    `git checkout --detach ${flatpakRevision}`,
    'flatpak-builder --user --install --force-clean build-dir packaging/linux/flatpak/cd.cc.kosh.Kosh.yml',
  ].join(' && '),
};

function artifactDetails(filename: string) {
  const size = (release.sizes as Record<string, number>)[filename];
  const sha256 = (release.sha256 as Record<string, string>)[filename];
  if (!size || !sha256) throw new Error('Missing release metadata for ' + filename);
  return {
    filename, sha256,
    sizeMb: (size / (1024 * 1024)).toFixed(1) + ' MB',
    downloadPath: `${RELEASE_BASE_URL}/${filename}`,
  };
}

export const RELEASE_CATALOG: Record<TargetOS, PlatformRelease> = {
  macos: {
    os: 'macos',
    name: 'macOS',
    gpuApi: 'Metal 3',
    windowing: 'AppKit + CoreText',
    artifacts: [
      {
        id: 'macos-arm64-dmg',
        os: 'macos',
        arch: 'arm64',
        format: 'Universal DMG (Apple Silicon & Intel)',
        ...artifactDetails(files.dmg),
        gpuBackend: 'Metal 3',
        minOsVersion: 'macOS 11.0+ (Apple silicon and Intel)',
        primary: true,
      },
      {
        id: 'macos-x64-pkg',
        os: 'macos',
        arch: 'x64',
        format: 'Universal Installer (.pkg)',
        ...artifactDetails(files.pkg),
        gpuBackend: 'Metal 2.4 / Metal 3',
        minOsVersion: 'macOS 11.0+ (Intel x86_64 & Apple Silicon)',
        primary: true,
      },
      {
        id: 'macos-arm64-tar',
        os: 'macos',
        arch: 'arm64',
        format: 'Portable App Bundle (.tar.gz)',
        ...artifactDetails(files.macArchive),
        gpuBackend: 'Metal 3',
        minOsVersion: 'macOS 11.0+',
        primary: false,
      },
    ],
    packageManagers: [
      {
        id: 'homebrew',
        label: 'Homebrew (Tap)',
        command: 'brew install --cask koshdb/tap/kosh',
        note: 'Official koshdb/homebrew-tap cask with Universal Apple Silicon & Intel bundle.',
        registryUrl: 'https://github.com/koshdb/homebrew-tap',
        registryLabel: 'koshdb/homebrew-tap',
        status: 'Live',
      },
      {
        id: 'pkg',
        label: 'macOS .pkg',
        command: `curl -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.pkg`,
        note: 'The PKG has no publisher signature. Check the file digest before installation.',
        registryUrl: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.pkg`,
        registryLabel: 'Download .pkg',
        status: 'Live',
      },
      {
        id: 'cargo',
        label: 'Cargo',
        command: CARGO_INSTALL,
        note: 'Build the tagged release with all drivers using stable Rust.',
        registryUrl: GITHUB_REPO_URL,
        registryLabel: 'koshdb/kosh',
        status: 'Live',
      },
    ],
  },
  linux: {
    os: 'linux',
    name: 'Linux',
    gpuApi: 'Vulkan 1.3',
    windowing: 'Wayland & X11',
    artifacts: [
      {
        id: 'linux-x64-appimage',
        os: 'linux',
        arch: 'x64',
        format: 'AppImage (x86_64)',
        ...artifactDetails(files.x64AppImage),
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'glibc 2.35+ · Wayland / X11',
        primary: true,
      },
      {
        id: 'linux-arm64-appimage',
        os: 'linux',
        arch: 'arm64',
        format: 'AppImage (ARM64)',
        ...artifactDetails(files.arm64AppImage),
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'glibc 2.35+ · Wayland / X11',
        primary: true,
      },
      {
        id: 'linux-x64-deb',
        os: 'linux',
        arch: 'x64',
        format: 'Debian / Ubuntu (.deb)',
        ...artifactDetails(files.deb),
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'Ubuntu 22.04+ / Debian 12+',
        primary: false,
      },
      {
        id: 'linux-arm64-deb',
        os: 'linux',
        arch: 'arm64',
        format: 'Debian / Ubuntu (.deb)',
        ...artifactDetails(files.arm64Deb),
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'Ubuntu 22.04+ / Debian 12+',
        primary: false,
      },
      ...(['x64', 'arm64'] as const).map((arch): DownloadArtifact => ({
        id: `linux-${arch}-rpm`,
        os: 'linux',
        arch,
        format: 'Fedora / RHEL (.rpm)',
        ...artifactDetails(arch === 'arm64' ? files.arm64Rpm : files.rpm),
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'glibc 2.35+ · Wayland / X11',
        primary: false,
      })),
    ],
    packageManagers: [
      installerCommand('deb', 'x64'),
      installerCommand('rpm', 'x64'),
      {
        id: 'nix',
        label: 'Nix Flake',
        command: 'nix run github:koshdb/kosh',
        note: 'Reproducible Nix flake with Vulkan, Wayland, and X11 runtime libs.',
        registryUrl: `${GITHUB_REPO_URL}/blob/main/flake.nix`,
        registryLabel: 'flake.nix',
        status: 'Live',
      },
      ...(flatpakDownload ? [flatpakDownload] : []),
      {
        id: 'flatpak',
        label: 'Flatpak (local build)',
        command: FLATPAK_RECIPE.command,
        note: `Local build for Kosh ${FLATPAK_RECIPE.version}. The Flathub submission is closed.`,
        registryUrl: FLATPAK_RECIPE.url,
        registryLabel: 'packaging/linux/flatpak',
        status: 'Manifest Verified',
      },
    ],
  },
  windows: {
    os: 'windows',
    name: 'Windows',
    gpuApi: 'DirectX 12',
    windowing: 'Win32 + DirectWrite',
    artifacts: [
      {
        id: 'windows-x64-msi',
        os: 'windows',
        arch: 'x64',
        format: 'MSI Installer (.msi)',
        ...artifactDetails(files.x64Msi),
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 10 21H2+ / 11',
        primary: true,
      },
      {
        id: 'windows-arm64-msi',
        os: 'windows',
        arch: 'arm64',
        format: 'ARM64 Installer (.msi)',
        ...artifactDetails(files.arm64Msi),
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 11 ARM64',
        primary: true,
      },
      {
        id: 'windows-x64-zip',
        os: 'windows',
        arch: 'x64',
        format: 'Portable Archive (.zip)',
        ...artifactDetails(files.windowsArchive),
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 10+ (No Admin)',
        primary: false,
      },
      {
        id: 'windows-arm64-zip',
        os: 'windows',
        arch: 'arm64',
        format: 'Portable Archive (.zip)',
        ...artifactDetails(files.arm64WindowsArchive),
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 11 ARM64',
        primary: false,
      },
    ],
    packageManagers: [
      {
        id: 'scoop',
        label: 'Scoop (Bucket)',
        command: 'scoop bucket add koshdb https://github.com/koshdb/scoop-bucket && scoop install kosh',
        note: 'Live Scoop bucket (x64 & arm64 portable build, no admin prompt required).',
        registryUrl: 'https://github.com/koshdb/scoop-bucket',
        registryLabel: 'koshdb/scoop-bucket',
        status: 'Live',
      },
      installerCommand('msi', 'x64'),
      {
        id: 'chocolatey',
        label: 'Chocolatey',
        command: 'choco install kosh',
        note: 'Installs the most recent approved package. New releases may await review.',
        registryUrl: 'https://community.chocolatey.org/packages/kosh',
        registryLabel: 'community.chocolatey.org',
        status: 'Live',
      },
    ],
  },
};

export interface NavigatorHints {
  userAgent?: string;
  platform?: string;
  uaDataPlatform?: string;
  uaDataArchitecture?: string;
}

export function detectEnvironmentFromHints(hints: NavigatorHints): DetectedEnvironment {
  const ua = (hints.userAgent || '').toLowerCase();
  const platform = (hints.platform || '').toLowerCase();
  const chPlatform = (hints.uaDataPlatform || '').toLowerCase();
  const chArch = (hints.uaDataArchitecture || '').toLowerCase();

  let os: TargetOS = 'macos';
  let detected = false;

  if (chPlatform.includes('win') || ua.includes('windows') || platform.includes('win')) {
    os = 'windows';
    detected = true;
  } else if (
    chPlatform.includes('mac') ||
    ua.includes('macintosh') ||
    ua.includes('mac os x') ||
    platform.includes('mac')
  ) {
    os = 'macos';
    detected = true;
  } else if (
    chPlatform.includes('linux') ||
    ua.includes('linux') ||
    ua.includes('x11') ||
    platform.includes('linux')
  ) {
    os = 'linux';
    detected = true;
  }

  let arch: TargetArch = os === 'macos' ? 'arm64' : 'x64';

  if (
    chArch.includes('arm') ||
    ua.includes('arm64') ||
    ua.includes('aarch64') ||
    platform.includes('arm') ||
    platform.includes('aarch64')
  ) {
    arch = 'arm64';
  } else if (
    chArch.includes('x86') ||
    chArch.includes('amd64') ||
    ua.includes('x86_64') ||
    ua.includes('win64') ||
    ua.includes('wow64') ||
    ua.includes('x64')
  ) {
    arch = 'x64';
  }

  return formatDetectedEnvironment(os, arch, detected);
}

export function formatDetectedEnvironment(
  os: TargetOS,
  arch: TargetArch,
  detected = true,
): DetectedEnvironment {
  const osLabel = RELEASE_CATALOG[os].name;
  const archLabel =
    os === 'macos'
      ? arch === 'arm64'
        ? 'Apple Silicon'
        : 'Intel x86_64'
      : arch === 'arm64'
        ? 'ARM64'
        : 'x86_64';

  return {
    os,
    arch,
    osLabel,
    archLabel,
    detected,
  };
}

export function getPrimaryArtifact(os: TargetOS, arch: TargetArch): DownloadArtifact {
  const release = RELEASE_CATALOG[os];
  return (
    release.artifacts.find((item) => item.arch === arch && item.primary) ||
    release.artifacts.find((item) => item.primary) ||
    release.artifacts[0]
  );
}

export function getArtifactsForSelection(os: TargetOS, arch: TargetArch): DownloadArtifact[] {
  const release = RELEASE_CATALOG[os];
  const exact = release.artifacts.filter((a) => a.arch === arch);
  if (os !== 'macos') return exact;
  // All three Mac downloads are universal, regardless of the suggested format.
  const others = release.artifacts.filter((a) => a.arch !== arch);
  return [...exact, ...others];
}

export function buildChecksumsText(): string {
  const lines = [
    `# Kosh ${RELEASE_VERSION} — Release Artifact Checksums`,
    '# Licensed under Apache-2.0 — Amit Anand',
    '',
  ];
  for (const [filename, hash] of Object.entries(release.sha256)) {
    lines.push(`${hash}  ${filename}`);
  }
  return `${lines.join('\n')}\n`;
}

export function buildInstallScript(rawOs: string, rawArch: string): string {
  const os: TargetOS =
    rawOs === 'macos' || rawOs === 'linux' || rawOs === 'windows' ? rawOs : 'linux';
  const arch: TargetArch = rawArch === 'arm64' ? 'arm64' : 'x64';
  const artifact = getPrimaryArtifact(os, arch);

  if (os === 'windows') {
    return [
      `# Kosh ${RELEASE_VERSION} Installer Bootstrap (${artifact.filename})`,
      `$ErrorActionPreference = "Stop"`,
      `$Version = "${RELEASE_VERSION}"`,
      `$Artifact = "${artifact.filename}"`,
      `$ExpectedSha256 = "${artifact.sha256}"`,
      `Write-Host "Kosh v$Version — Native Rust + GPUI (${artifact.gpuBackend})"`,
      `Write-Host "Scoop: scoop bucket add koshdb https://github.com/koshdb/scoop-bucket && scoop install kosh"`,
      `Write-Host "Expected SHA-256 ($Artifact): $ExpectedSha256"`,
      '',
    ].join('\r\n');
  }

  return [
    '#!/usr/bin/env sh',
    'set -eu',
    `# Kosh ${RELEASE_VERSION} Installer Bootstrap (${artifact.filename})`,
    `VERSION="${RELEASE_VERSION}"`,
    `ARTIFACT="${artifact.filename}"`,
    `EXPECTED_SHA256="${artifact.sha256}"`,
    `echo "Kosh v\${VERSION} — Native Rust + GPUI (${artifact.gpuBackend})"`,
    `echo "Target artifact: \${ARTIFACT}"`,
    `echo "Expected SHA-256: \${EXPECTED_SHA256}"`,
    os === 'macos'
      ? 'echo "Install via Homebrew: brew install --cask koshdb/tap/kosh"'
      : 'echo "After verifying the checksum, run: chmod +x $ARTIFACT && ./$ARTIFACT"',
    '',
  ].join('\n');
}
