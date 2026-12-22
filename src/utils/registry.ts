export const REGISTRY_REPOSITORY = 'https://github.com/koshdb/registry';
export const SOURCE_REPOSITORIES = {
  driver: 'https://github.com/koshdb/drivers',
  plugin: 'https://github.com/koshdb/plugins',
  package: 'https://github.com/koshdb/packages',
} as const;

export const PERMISSION_LABELS = {
  database: 'Database',
  'local-files': 'Local files',
  'native-code': 'Native code',
  network: 'Network',
} as const;

export type RegistryKind = keyof typeof SOURCE_REPOSITORIES;
export type RegistryPermission = keyof typeof PERMISSION_LABELS;

export interface RegistryEntry {
  id: string;
  kind: RegistryKind;
  name: string;
  version: string;
  repository: string;
  revision: string;
  ownerId: number;
  permissions: RegistryPermission[];
}

export interface RegistryIndex {
  schemaVersion: 1;
  entries: RegistryEntry[];
}

const OFFICIAL_OWNER_ID = 366121442;

export function isOfficialEntry(entry: RegistryEntry): boolean {
  return entry.id.startsWith('koshdb/') && entry.ownerId === OFFICIAL_OWNER_ID &&
    entry.repository === 'https://github.com/koshdb/' + entry.kind + '-' + entry.id.slice('koshdb/'.length);
}

export function matchesSource(entry: RegistryEntry, term: string): boolean {
  const query = term.trim().toLowerCase();
  return [entry.id, entry.kind, entry.name, entry.version, entry.revision,
    ...entry.permissions, ...entry.permissions.map(key => PERMISSION_LABELS[key])]
    .some(value => value.toLowerCase().includes(query));
}

// Only link to an exact GitHub commit under the registered namespace.
export function sourceCommit(entry: RegistryEntry): string {
  const owner = entry.id.split('/')[0];
  const match = /^https:\/\/github\.com\/([a-z0-9-]+)\/([a-z0-9-]+)$/.exec(entry.repository);
  if (!match || match[1] !== owner || !/^(?!0{40}$)[a-f0-9]{40}$/.test(entry.revision)) {
    throw new Error('Invalid registry source');
  }
  return entry.repository + '/commit/' + entry.revision;
}
