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

export const RELEASE_TAG = 'v0.5.4';
export const RELEASE_VERSION = '0.5.4';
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
        sizeMb: '53.8 MB',
        gpuBackend: 'Metal 3',
        minOsVersion: 'macOS 11.0+ (M1–M4 & Intel)',
        sha256: '2249a9509deb447e4e9c3e60ec8cdf1a9a6329d24bbaeb87bdf0677eb949d3b4',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.dmg`,
        primary: true,
      },
      {
        id: 'macos-x64-pkg',
        os: 'macos',
        arch: 'x64',
        format: 'Universal Installer (.pkg)',
        filename: `Kosh-${RELEASE_VERSION}-universal.pkg`,
        sizeMb: '48.6 MB',
        gpuBackend: 'Metal 2.4 / Metal 3',
        minOsVersion: 'macOS 11.0+ (Intel x86_64 & Apple Silicon)',
        sha256: '23f5f115fed689b3e27a86fbc04137168e726c694fb242bbc69b63aa8dfc75b4',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.pkg`,
        primary: true,
      },
      {
        id: 'macos-arm64-tar',
        os: 'macos',
        arch: 'arm64',
        format: 'Portable App Bundle (.tar.gz)',
        filename: `Kosh-${RELEASE_VERSION}-macos-universal.tar.gz`,
        sizeMb: '48.6 MB',
        gpuBackend: 'Metal 3',
        minOsVersion: 'macOS 11.0+',
        sha256: '3516807967bac5a5cad2d5951c2fe79e5bf5ba53d357f5dd0bba5914f438217c',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-macos-universal.tar.gz`,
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
        note: 'Installs cleanly into /Applications via macOS Installer.',
        registryUrl: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.pkg`,
        registryLabel: 'Download .pkg',
        status: 'Live',
      },
      {
        id: 'cargo',
        label: 'Cargo',
        command: `cargo install --git ${GITHUB_REPO_URL} desktop-application --locked`,
        note: 'Builds directly from source with Rust 1.85+ toolchain.',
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
        filename: `Kosh-${RELEASE_VERSION}-x86_64.AppImage`,
        sizeMb: '25.8 MB',
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'glibc 2.35+ · Wayland / X11',
        sha256: '738b67fd0c3041540ccb1ccc8559bb2afdc019789306759894e90117f3e71a61',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.AppImage`,
        primary: true,
      },
      {
        id: 'linux-arm64-appimage',
        os: 'linux',
        arch: 'arm64',
        format: 'AppImage (ARM64)',
        filename: `Kosh-${RELEASE_VERSION}-aarch64.AppImage`,
        sizeMb: '25.3 MB',
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'glibc 2.35+ · Wayland / X11',
        sha256: 'e8af4e356273fa440ee9a25f1dc784d63c80f620909de38ced2827b2876c18b5',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-aarch64.AppImage`,
        primary: true,
      },
      {
        id: 'linux-x64-deb',
        os: 'linux',
        arch: 'x64',
        format: 'Debian / Ubuntu (.deb)',
        filename: `Kosh-${RELEASE_VERSION}-amd64.deb`,
        sizeMb: '19.2 MB',
        gpuBackend: 'Vulkan 1.3',
        minOsVersion: 'Ubuntu 22.04+ / Debian 12+',
        sha256: '79bded6491b68675b0f1ae8b0a417f8e5932864e63a306761ac47e2712b1febf',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-amd64.deb`,
        primary: false,
      },
    ],
    packageManagers: [
      {
        id: 'deb',
        label: 'Debian / Ubuntu',
        command: `curl -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-amd64.deb && sudo apt install ./Kosh-${RELEASE_VERSION}-amd64.deb`,
        note: 'Desktop entry, AppStream metadata, icons, and Vulkan runtime deps.',
        registryUrl: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-amd64.deb`,
        registryLabel: 'Download .deb',
        status: 'Live',
      },
      {
        id: 'rpm',
        label: 'Fedora / RHEL',
        command: `curl -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.rpm && sudo dnf install ./Kosh-${RELEASE_VERSION}-x86_64.rpm`,
        note: 'RPM package for Fedora, RHEL, and openSUSE.',
        registryUrl: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.rpm`,
        registryLabel: 'Download .rpm',
        status: 'Live',
      },
      {
        id: 'nix',
        label: 'Nix Flake',
        command: 'nix run github:koshdb/kosh',
        note: 'Reproducible Nix flake with Vulkan, Wayland, and X11 runtime libs.',
        registryUrl: `${GITHUB_REPO_URL}/blob/main/flake.nix`,
        registryLabel: 'flake.nix',
        status: 'Live',
      },
      {
        id: 'flatpak',
        label: 'Flathub (Manifest)',
        command: 'flatpak-builder --user --install --force-clean build-dir cd.cc.kosh.Kosh.yml',
        note: 'Offline Freedesktop 25.08 Flatpak manifest verified (PR #11653 closed pending repo age).',
        registryUrl: `${GITHUB_REPO_URL}/tree/main/packaging/linux/flatpak`,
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
        filename: `Kosh-${RELEASE_VERSION}-x86_64.msi`,
        sizeMb: '20.5 MB',
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 10 21H2+ / 11',
        sha256: '456c744e0f7a6c654c0cfbec1397299ed2d910aeecb45cb668a03ac3ad218971',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.msi`,
        primary: true,
      },
      {
        id: 'windows-arm64-msi',
        os: 'windows',
        arch: 'arm64',
        format: 'ARM64 Installer (.msi)',
        filename: `Kosh-${RELEASE_VERSION}-aarch64.msi`,
        sizeMb: '19.8 MB',
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 11 ARM64',
        sha256: '17cd6f950634deccc518cdc72f682f5b9b71a432db2a2c88265b80b2656dcfaf',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-aarch64.msi`,
        primary: true,
      },
      {
        id: 'windows-x64-zip',
        os: 'windows',
        arch: 'x64',
        format: 'Portable Archive (.zip)',
        filename: `Kosh-${RELEASE_VERSION}-x86_64-windows.zip`,
        sizeMb: '24.9 MB',
        gpuBackend: 'DirectX 12',
        minOsVersion: 'Windows 10+ (No Admin)',
        sha256: 'e8993b57a0467b21ccbf21ff4b68e778f2fb24f84d644461a7ace377a7e6e1ce',
        downloadPath: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64-windows.zip`,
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
      {
        id: 'msi',
        label: 'PowerShell (.msi)',
        command: `curl.exe -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.msi`,
        note: 'Downloads the official Windows x64 MSI installer from GitHub Releases.',
        registryUrl: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.msi`,
        registryLabel: 'Download .msi',
        status: 'Live',
      },
      {
        id: 'chocolatey',
        label: 'Chocolatey (Submitted)',
        command: 'choco install kosh',
        note: 'kosh.0.5.4.nupkg pushed to community.chocolatey.org (moderation pending).',
        registryUrl: 'https://community.chocolatey.org/packages/kosh',
        registryLabel: 'community.chocolatey.org',
        status: 'Submitted',
      },
      {
        id: 'winget',
        label: 'Winget (PR #508348)',
        command: 'winget install cd.cc.kosh.Kosh',
        note: 'Submitted to microsoft/winget-pkgs (x64 & arm64 MSI manifests awaiting CLA & merge).',
        registryUrl: 'https://github.com/microsoft/winget-pkgs/pull/508348',
        registryLabel: 'winget-pkgs#508348',
        status: 'PR Open',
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
      ? 'echo "Install via Homebrew: brew install --cask koshdb/tap/kosh"'
      : 'echo "Install via Flatpak (PR #11653): flatpak install flathub cd.cc.kosh.Kosh"',
    '',
  ].join('\n');
}
