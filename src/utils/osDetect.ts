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
}

export interface PlatformRelease {
  os: TargetOS;
  name: string;
  gpuApi: string;
  windowing: string;
  artifacts: DownloadArtifact[];
  packageManagers: PackageCommand[];
}

export const RELEASE_TAG = 'v0.2.0-beta.4';
export const RELEASE_VERSION = '0.2.0-beta.4';
export const GITHUB_REPO_URL = 'https://github.com/koshdb/kosh';
export const GITHUB_RELEASE_URL = `${GITHUB_REPO_URL}/releases/tag/${RELEASE_TAG}`;
export const RELEASE_BASE_URL = `${GITHUB_REPO_URL}/releases/download/${RELEASE_TAG}`;
export const SHA256SUMS_URL = `${RELEASE_BASE_URL}/SHA256SUMS.txt`;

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
        filename: `Kosh-${RELEASE_VERSION}-universal.dmg`,
        sizeMb: '66.9 MB',
        gpuBackend: 'Metal 3',
        minOsVersion: 'macOS 11.0+ (M1–M4 & Intel)',
        sha256: '2c6d55ba9948cf7bbe408c182ff430a7c8ce73548f5aab55d5e4a7043a40ed4d',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.dmg`,
        primary: true,
      },
      {
        id: 'macos-x64-pkg',
        os: 'macos',
        arch: 'x64',
        format: 'Universal Installer (.pkg)',
        filename: `Kosh-${RELEASE_VERSION}-universal.pkg`,
        sizeMb: '59.1 MB',
        gpuBackend: 'Metal 2.4 / Metal 3',
        minOsVersion: 'macOS 11.0+ (Intel x86_64 & Apple Silicon)',
        sha256: '32c3bf55b043cbb58f5d38e0770a109eec076d14c9f820dce3e76dc27f23aaca',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.pkg`,
        primary: true,
      },
      {
        id: 'macos-arm64-tar',
        os: 'macos',
        arch: 'arm64',
        format: 'Portable App Bundle (.tar.gz)',
        filename: `Kosh-${RELEASE_VERSION}-macos-universal.tar.gz`,
        sizeMb: '59.1 MB',
        gpuBackend: 'Metal 3',
        minOsVersion: 'macOS 11.0+',
        sha256: '911a54dcdb14f754f0224ee6690b32cd509bcb089602288159a7cf7dafae0e41',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-macos-universal.tar.gz`,
        primary: false,
      },
    ],
    packageManagers: [
      {
        id: 'homebrew',
        label: 'Homebrew (Manifest Ready)',
        command: `curl -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.dmg`,
        note: 'Direct Universal DMG download; Homebrew cask tap formula included in repo.',
      },
      {
        id: 'cargo',
        label: 'Cargo',
        command: `cargo install --git ${GITHUB_REPO_URL} kosh-app --locked`,
        note: 'Builds directly from source with Rust 1.85+ toolchain.',
      },
      {
        id: 'pkg',
        label: 'macOS .pkg',
        command: `curl -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.pkg`,
        note: 'Installs cleanly into /Applications via macOS Installer.',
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
        filename: `Kosh-${RELEASE_VERSION}-x86_64.AppImage`,
        sizeMb: '28.1 MB',
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'glibc 2.31+ · Wayland / X11',
        sha256: 'd8becfcf719f3e7f44b73a2188f540094301cf28179a2d5a17effeb23b1f3cff',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.AppImage`,
        primary: true,
      },
      {
        id: 'linux-arm64-appimage',
        os: 'linux',
        arch: 'arm64',
        format: 'AppImage (ARM64)',
        filename: `Kosh-${RELEASE_VERSION}-aarch64.AppImage`,
        sizeMb: '27.0 MB',
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'glibc 2.31+ · Wayland / X11',
        sha256: '267b842f12a44a7621d4757f78681419d84501a384d2399b400db8a07aaf1668',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-aarch64.AppImage`,
        primary: true,
      },
      {
        id: 'linux-x64-deb',
        os: 'linux',
        arch: 'x64',
        format: 'Debian / Ubuntu (.deb)',
        filename: `Kosh-${RELEASE_VERSION}-amd64.deb`,
        sizeMb: '20.5 MB',
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'Ubuntu 22.04+ / Debian 12+',
        sha256: 'c2dbbfd621dcadde2772c0b7e0030ce925ac3c7b48e66f91ceecdecd3fcb78a4',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-amd64.deb`,
        primary: false,
      },
    ],
    packageManagers: [
      {
        id: 'deb',
        label: 'Debian / Ubuntu',
        command: `curl -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-amd64.deb && sudo apt install ./Kosh-${RELEASE_VERSION}-amd64.deb`,
        note: 'Desktop entry, MIME associations, and Vulkan runtime deps.',
      },
      {
        id: 'rpm',
        label: 'Fedora / RHEL',
        command: `curl -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.rpm && sudo dnf install ./Kosh-${RELEASE_VERSION}-x86_64.rpm`,
        note: 'RPM package for Fedora, RHEL, and openSUSE.',
      },
      {
        id: 'cargo',
        label: 'Cargo',
        command: `cargo install --git ${GITHUB_REPO_URL} kosh-app --locked`,
        note: 'Compiles natively against local Vulkan and fontconfig headers.',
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
        filename: `Kosh-${RELEASE_VERSION}-x86_64.msi`,
        sizeMb: '22.4 MB',
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 10 21H2+ / 11',
        sha256: '7e7ac1a0ee6fd16ada4767bd485eec893d1466ded2d22d1977d6fc303752fe78',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.msi`,
        primary: true,
      },
      {
        id: 'windows-arm64-msi',
        os: 'windows',
        arch: 'arm64',
        format: 'ARM64 Installer (.msi)',
        filename: `Kosh-${RELEASE_VERSION}-aarch64.msi`,
        sizeMb: '21.4 MB',
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 11 ARM64',
        sha256: '4e69313b4f82d13dc5ce06905e09f746d84501a384d2399b400db8a07aaf1668',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-aarch64.msi`,
        primary: true,
      },
      {
        id: 'windows-x64-zip',
        os: 'windows',
        arch: 'x64',
        format: 'Portable Archive (.zip)',
        filename: `Kosh-${RELEASE_VERSION}-x86_64-windows.zip`,
        sizeMb: '27.3 MB',
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 10+ (No Admin)',
        sha256: '9d3ecdbc3baae8373fb7309a6d694d8bf4ea220e995e37fa558a10ccd20c2b59',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64-windows.zip`,
        primary: false,
      },
    ],
    packageManagers: [
      {
        id: 'msi',
        label: 'PowerShell (.msi)',
        command: `curl.exe -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.msi`,
        note: 'Downloads the official Windows x64 MSI installer from GitHub Releases.',
      },
      {
        id: 'exe',
        label: 'Setup (.exe)',
        command: `curl.exe -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64-setup.exe`,
        note: 'User-scoped NSIS installer with Start Menu & Desktop shortcuts.',
      },
      {
        id: 'cargo',
        label: 'Cargo',
        command: `cargo install --git ${GITHUB_REPO_URL} kosh-app --locked`,
        note: 'Builds with MSVC toolchain and Windows SDK DirectX 12.',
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
  const others = release.artifacts.filter((a) => a.arch !== arch);
  return [...exact, ...others];
}

export function buildChecksumsText(): string {
  const lines = [
    `# Kosh ${RELEASE_VERSION} — Release Artifact Checksums`,
    '# Licensed under Apache-2.0 — Amit Anand',
    '',
  ];
  for (const platform of Object.values(RELEASE_CATALOG)) {
    for (const artifact of platform.artifacts) {
      lines.push(`${artifact.sha256}  ${artifact.filename}`);
    }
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
      `Write-Host "Recommended package manager: winget install cd.cc.kosh.Kosh"`,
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
      ? 'echo "Install via Homebrew: brew install --cask kosh"'
      : 'echo "Install via Flatpak: flatpak install flathub cd.cc.kosh.Kosh"',
    '',
  ].join('\n');
}
