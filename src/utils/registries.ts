import { GITHUB_RELEASE_URL, GITHUB_REPO_URL, RELEASE_BASE_URL, RELEASE_VERSION } from './osDetect';

export type RegistryOsFilter = 'all' | 'macos' | 'windows' | 'linux' | 'cross-platform';

export type RegistryStatus = 'live' | 'submitted' | 'pr-open' | 'recipe-ready' | 'pending-history';

export interface RegistryLink {
  label: string;
  url: string;
}

export interface PackageRegistryEntry {
  id: string;
  name: string;
  platform: 'macOS' | 'Windows' | 'Linux' | 'Cross-Platform';
  osGroup: Exclude<RegistryOsFilter, 'all'>;
  packageId: string;
  status: RegistryStatus;
  statusLabel: string;
  command: string;
  primaryUrl: string;
  primaryLinkLabel: string;
  secondaryLinks: RegistryLink[];
  notes: string;
}

export const PACKAGE_REGISTRIES: PackageRegistryEntry[] = [
  {
    id: 'homebrew-tap',
    name: 'Homebrew Cask Tap',
    platform: 'macOS',
    osGroup: 'macos',
    packageId: 'koshdb/tap/kosh',
    status: 'live',
    statusLabel: 'Live Now',
    command: 'brew install --cask koshdb/tap/kosh',
    primaryUrl: 'https://github.com/koshdb/homebrew-tap',
    primaryLinkLabel: 'koshdb/homebrew-tap',
    secondaryLinks: [
      {
        label: 'Cask Formula',
        url: 'https://github.com/koshdb/homebrew-tap/blob/main/Casks/kosh.rb',
      },
      {
        label: 'Universal DMG',
        url: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.dmg`,
      },
    ],
    notes: 'Official tap publishing the Apple Silicon + Intel Universal DMG bundle (passes brew style).',
  },
  {
    id: 'scoop-bucket',
    name: 'Scoop Bucket',
    platform: 'Windows',
    osGroup: 'windows',
    packageId: 'koshdb/kosh',
    status: 'live',
    statusLabel: 'Live Now',
    command: 'scoop bucket add koshdb https://github.com/koshdb/scoop-bucket && scoop install kosh',
    primaryUrl: 'https://github.com/koshdb/scoop-bucket',
    primaryLinkLabel: 'koshdb/scoop-bucket',
    secondaryLinks: [
      {
        label: 'Manifest JSON',
        url: 'https://github.com/koshdb/scoop-bucket/blob/main/bucket/kosh.json',
      },
    ],
    notes: 'Portable x64 & ARM64 installation with desktop shortcuts and zero admin elevation.',
  },
  {
    id: 'chocolatey',
    name: 'Chocolatey Community',
    platform: 'Windows',
    osGroup: 'windows',
    packageId: 'kosh',
    status: 'submitted',
    statusLabel: 'Submitted',
    command: 'choco install kosh',
    primaryUrl: 'https://community.chocolatey.org/packages/kosh',
    primaryLinkLabel: 'community.chocolatey.org/packages/kosh',
    secondaryLinks: [
      {
        label: `kosh.${RELEASE_VERSION}.nupkg`,
        url: `${RELEASE_BASE_URL}/kosh.${RELEASE_VERSION}.nupkg`,
      },
      {
        label: 'Nuspec Source',
        url: `${GITHUB_REPO_URL}/blob/main/packaging/windows/chocolatey/kosh.nuspec`,
      },
    ],
    notes: `Automated v${RELEASE_VERSION} .nupkg pushed to push.chocolatey.org (awaiting Chocolatey moderation).`,
  },
  {
    id: 'winget',
    name: 'Winget (Microsoft)',
    platform: 'Windows',
    osGroup: 'windows',
    packageId: 'cd.cc.kosh.Kosh',
    status: 'pr-open',
    statusLabel: 'PR #508348 Open',
    command: 'winget install cd.cc.kosh.Kosh',
    primaryUrl: 'https://github.com/microsoft/winget-pkgs/pull/508348',
    primaryLinkLabel: 'microsoft/winget-pkgs#508348',
    secondaryLinks: [
      {
        label: '1.10.0 Manifests',
        url: `${GITHUB_REPO_URL}/tree/main/packaging/windows/winget`,
      },
    ],
    notes: 'Multi-file 1.10.0 WiX MSI manifests (x64 & ARM64 with extracted ProductCode GUIDs) submitted upstream.',
  },
  {
    id: 'windows-msix',
    name: 'Windows MSIX & Microsoft Store',
    platform: 'Windows',
    osGroup: 'windows',
    packageId: 'cd.cc.kosh.Kosh',
    status: 'live',
    statusLabel: 'MSIX Ready',
    command: `Add-AppxPackage .\\Kosh-${RELEASE_VERSION}-x86_64.msix`,
    primaryUrl: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.msix`,
    primaryLinkLabel: 'x64 & ARM64 .msix',
    secondaryLinks: [
      {
        label: 'ARM64 .msix',
        url: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-aarch64.msix`,
      },
      {
        label: 'AppxManifest.xml',
        url: `${GITHUB_REPO_URL}/tree/main/packaging/windows/msix`,
      },
    ],
    notes: 'Packaged MSIX archives for x64 and ARM64 with Store Identity overrides (KOSH_MSIX_IDENTITY_NAME).',
  },
  {
    id: 'linux-deb-rpm',
    name: 'Debian (.deb) & Fedora / RHEL (.rpm)',
    platform: 'Linux',
    osGroup: 'linux',
    packageId: 'kosh',
    status: 'live',
    statusLabel: 'Live Now',
    command: `curl -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-amd64.deb && sudo apt install ./Kosh-${RELEASE_VERSION}-amd64.deb`,
    primaryUrl: GITHUB_RELEASE_URL,
    primaryLinkLabel: `GitHub Releases v${RELEASE_VERSION}`,
    secondaryLinks: [
      {
        label: 'amd64 .deb',
        url: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-amd64.deb`,
      },
      {
        label: 'x86_64 .rpm',
        url: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.rpm`,
      },
    ],
    notes: 'Built on Ubuntu 22.04 (glibc 2.35+) for x86_64 and ARM64 with icons, desktop entry, and AppStream metadata.',
  },
  {
    id: 'appimagehub',
    name: 'AppImage & AppImageHub',
    platform: 'Linux',
    osGroup: 'linux',
    packageId: 'Kosh.AppImage',
    status: 'pr-open',
    statusLabel: 'PR #13787 Open',
    command: `curl -fsSLO ${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.AppImage && chmod +x Kosh-${RELEASE_VERSION}-x86_64.AppImage && ./Kosh-${RELEASE_VERSION}-x86_64.AppImage`,
    primaryUrl: 'https://github.com/AppImage/appimage.github.io/pull/13787',
    primaryLinkLabel: 'AppImageHub#13787',
    secondaryLinks: [
      {
        label: 'x86_64 AppImage',
        url: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.AppImage`,
      },
      {
        label: 'ARM64 AppImage',
        url: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-aarch64.AppImage`,
      },
    ],
    notes: 'Portable x86_64 & ARM64 AppImages live; upstream Firejail catalog test flagged missing bundled libxkbcommon-x11.so.0 for next release.',
  },
  {
    id: 'nix-flake',
    name: 'Nix Flake',
    platform: 'Linux',
    osGroup: 'linux',
    packageId: 'github:koshdb/kosh',
    status: 'live',
    statusLabel: 'Live Now',
    command: 'nix run github:koshdb/kosh',
    primaryUrl: `${GITHUB_REPO_URL}/blob/main/flake.nix`,
    primaryLinkLabel: 'flake.nix',
    secondaryLinks: [
      {
        label: 'Registry Guide',
        url: `${GITHUB_REPO_URL}/blob/main/docs/wiki/Package-Registries.md`,
      },
    ],
    notes: 'Reproducible Nix flake with Vulkan, Wayland, X11, libxkbcommon, and OpenSSL runtime deps.',
  },
  {
    id: 'arch-aur',
    name: 'Arch User Repository (AUR)',
    platform: 'Linux',
    osGroup: 'linux',
    packageId: 'kosh / kosh-bin',
    status: 'recipe-ready',
    statusLabel: 'Recipe Synced',
    command: 'git clone https://github.com/koshdb/kosh.git && cd kosh/packaging/linux/arch/kosh-bin && makepkg -si',
    primaryUrl: `${GITHUB_REPO_URL}/tree/main/packaging/linux/arch`,
    primaryLinkLabel: 'PKGBUILD + .SRCINFO',
    secondaryLinks: [
      {
        label: 'kosh-bin Recipe',
        url: `${GITHUB_REPO_URL}/tree/main/packaging/linux/arch/kosh-bin`,
      },
    ],
    notes: 'Both source (`kosh`) and .deb-backed (`kosh-bin`) PKGBUILDs + .SRCINFO are synced for v0.5.4 (ready for AUR push once SSH key is linked).',
  },
  {
    id: 'flathub',
    name: 'Flathub / Flatpak',
    platform: 'Linux',
    osGroup: 'linux',
    packageId: 'cd.cc.kosh.Kosh',
    status: 'pending-history',
    statusLabel: 'Manifest Verified',
    command: 'flatpak-builder --user --install --force-clean build-dir cd.cc.kosh.Kosh.yml',
    primaryUrl: 'https://github.com/flathub/flathub/pull/11653',
    primaryLinkLabel: 'flathub#11653 Archive',
    secondaryLinks: [
      {
        label: 'Flatpak Manifest',
        url: `${GITHUB_REPO_URL}/tree/main/packaging/linux/flatpak`,
      },
      {
        label: 'AppStream MetaInfo',
        url: `${GITHUB_REPO_URL}/blob/main/packaging/linux/cd.cc.kosh.Kosh.metainfo.xml`,
      },
    ],
    notes: 'Offline Freedesktop 25.08 + cargo-sources.json build & flatpak-builder-lint pass with 0 errors; awaiting repo history age before manual Flathub resubmission.',
  },
  {
    id: 'snapcraft',
    name: 'Snapcraft',
    platform: 'Linux',
    osGroup: 'linux',
    packageId: 'kosh',
    status: 'recipe-ready',
    statusLabel: 'Recipe Ready',
    command: 'snapcraft pack # inside packaging/linux/snap/',
    primaryUrl: `${GITHUB_REPO_URL}/blob/main/packaging/linux/snap/snapcraft.yaml`,
    primaryLinkLabel: 'snapcraft.yaml',
    secondaryLinks: [
      {
        label: 'Packaging Guide',
        url: `${GITHUB_REPO_URL}/blob/main/docs/wiki/Package-Registries.md`,
      },
    ],
    notes: 'core22 GNOME extension snap definition maintained in-repo; awaits interactive Ubuntu One Store publish.',
  },
  {
    id: 'cargo-source',
    name: 'Cargo & GitHub Releases',
    platform: 'Cross-Platform',
    osGroup: 'cross-platform',
    packageId: 'desktop-application',
    status: 'live',
    statusLabel: 'Live Now',
    command: `cargo install --git ${GITHUB_REPO_URL} desktop-application --locked`,
    primaryUrl: GITHUB_RELEASE_URL,
    primaryLinkLabel: `Release v${RELEASE_VERSION}`,
    secondaryLinks: [
      {
        label: 'SHA256SUMS.txt',
        url: `${RELEASE_BASE_URL}/SHA256SUMS.txt`,
      },
      {
        label: 'Source (.tar.gz)',
        url: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-source.tar.gz`,
      },
    ],
    notes: 'Compile directly from verified Rust 1.85+ sources or verify every binary via SHA256SUMS.txt.',
  },
];

export function filterPackageRegistries(
  filter: RegistryOsFilter | 'live-only',
): PackageRegistryEntry[] {
  if (filter === 'all') return PACKAGE_REGISTRIES;
  if (filter === 'live-only') {
    return PACKAGE_REGISTRIES.filter((entry) => entry.status === 'live');
  }
  return PACKAGE_REGISTRIES.filter(
    (entry) => entry.osGroup === filter || entry.osGroup === 'cross-platform',
  );
}
