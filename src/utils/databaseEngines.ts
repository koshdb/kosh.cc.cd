import catalog from './catalog.json';
import { services } from './installerFiles.mjs';

type ServiceId = keyof typeof services;
const installedServices = (Object.keys(services) as ServiceId[])
  .filter(id => catalog.drivers.some(driver => driver.family === id));

export type EngineCategory = 'all' | 'relational' | 'analytical' | 'keyvalue' | 'edge' | 'storage' | 'service';

export type EngineId =
  | 'postgresql'
  | 'mysql'
  | 'mariadb'
  | 'sqlite'
  | 'turso'
  | 'duckdb'
  | 'mongodb'
  | 'redis'
  | 'valkey'
  | 'clickhouse'
  | 'mssql'
  | 's3'
  | ServiceId;

export interface DatabaseEngineSpec {
  id: EngineId;
  name: string;
  shortName: string;
  category: Exclude<EngineCategory, 'all'>;
  categoryLabel: string;
  wireProtocol: string;
  rustCrate: string;
  authModes: string;
  accentHex: string;
  summary: string;
  workbenchFeature: string;
  sampleLabel: string;
  sampleQuery: string[];
  sampleResultMeta: string;
}

export const ENGINE_CATEGORIES: { id: EngineCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'relational', label: 'Relational SQL' },
  { id: 'analytical', label: 'Analytical OLAP' },
  { id: 'keyvalue', label: 'Document & KV' },
  { id: 'edge', label: 'Embedded & Edge' },
  { id: 'storage', label: 'Object storage' },
];

if (installedServices.length) ENGINE_CATEGORIES.push({ id: 'service', label: 'Services' });

const serviceSpecs = {
  rabbitmq: {
    accentHex: '#F97316', wireProtocol: 'RabbitMQ Management HTTP API',
    authModes: 'Username and password', sampleQuery: ['LIST queues'],
    sampleResultMeta: 'Queues in the selected virtual host',
    summary: 'Inspect queues and exchanges in a RabbitMQ virtual host.',
    workbenchFeature: 'Check message counts and consumers without fetching or acknowledging messages.',
    glyph: 'M3 5H14V10H3Z M10 14H21V19H10Z M14 7H18V14 M6 10V17H10',
  },
  jenkins: {
    accentHex: '#E35357', wireProtocol: 'Jenkins Remote Access API',
    authModes: 'Username and API token', sampleQuery: ['LIST jobs'],
    sampleResultMeta: 'Jobs visible to this account',
    summary: 'Browse Jenkins jobs and inspect the build queue.',
    workbenchFeature: 'Inspect jobs and queued builds without starting or cancelling work.',
    glyph: 'M4 3H13V8H4Z M11 16H20V21H11Z M8 8V12H16V16 M16 3L21 5.5L16 8Z',
  },
  kubernetes: {
    accentHex: '#4885ED', wireProtocol: 'Kubernetes API over HTTPS',
    authModes: 'Bearer token', sampleQuery: ['LIST pods'],
    sampleResultMeta: 'Pods in the selected namespace',
    summary: 'Check workloads and services within one namespace.',
    workbenchFeature: 'Browse pods, services, deployments, StatefulSets and jobs in a read-only grid.',
    glyph: 'M12 2L21 7V17L12 22L3 17V7Z M3 7L12 12L21 7 M12 12V22',
  },
} satisfies Record<ServiceId, Partial<DatabaseEngineSpec> & { glyph: string }>;

export function serviceGlyph(id: ServiceId) {
  return serviceSpecs[id];
}

export const DATABASE_ENGINES: DatabaseEngineSpec[] = [
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    shortName: 'Postgres',
    category: 'relational',
    categoryLabel: 'Relational SQL',
    wireProtocol: 'PostgreSQL v3 Binary Wire + rustls TLS',
    rustCrate: 'tokio-postgres · tokio-postgres-rustls',
    authModes: 'Password / SCRAM · TLS Disable / Prefer / Require',
    accentHex: '#5B7CFA',
    summary:
      'Introspect databases, schemas, tables, foreign keys, views, materialized views, indexes, and routines into a virtualized DataGrid with inline FK navigation and live EXPLAIN plans.',
    workbenchFeature: 'Schema/object tree, inline cell staging & FK jump navigation',
    sampleLabel: 'sql/orders-analytics.sql',
    sampleQuery: [
      'SELECT o.id, o.customer_id, c.full_name, o.status, o.total_amount',
      'FROM public.orders o',
      'JOIN public.customers c ON c.id = o.customer_id',
      'ORDER BY o.total_amount DESC LIMIT 100;',
    ],
    sampleResultMeta: 'PostgreSQL v3 · Staged DML diff preview ready',
  },
  {
    id: 'mysql',
    name: 'MySQL',
    shortName: 'MySQL',
    category: 'relational',
    categoryLabel: 'Relational SQL',
    wireProtocol: 'MySQL 8 Async Binary Protocol + rustls',
    rustCrate: 'mysql_async · rustls',
    authModes: 'caching_sha2_password · TLS · Read-Only Lock',
    accentHex: '#38BDF8',
    summary:
      'Browse MySQL catalogs, databases, tables, indexes, triggers, and stored routines cleanly with native DDL inspection and safe transaction diffing.',
    workbenchFeature: 'Database-scoped explorer tree, DDL preview & query history',
    sampleLabel: 'sql/mysql-inventory.sql',
    sampleQuery: [
      'EXPLAIN FORMAT=JSON',
      'SELECT sku, warehouse_id, available_qty',
      'FROM inventory_ledger WHERE available_qty < 25 ORDER BY updated_at DESC;',
    ],
    sampleResultMeta: 'MySQL Async · Index & FK metadata loaded',
  },
  {
    id: 'mariadb',
    name: 'MariaDB',
    shortName: 'MariaDB',
    category: 'relational',
    categoryLabel: 'Relational SQL',
    wireProtocol: 'MariaDB Async Protocol + rustls',
    rustCrate: 'mysql_async · rustls',
    authModes: 'Password Auth · TLS · Environment Tags',
    accentHex: '#2DD4BF',
    summary:
      'First-class MariaDB connection profile supporting sequences, views, triggers, stored routines, and per-type DataGrid formatting.',
    workbenchFeature: 'Routine template generation, DDL viewer & CSV/JSON export',
    sampleLabel: 'sql/mariadb-audit.sql',
    sampleQuery: [
      'SELECT table_schema, table_name, table_rows',
      'FROM information_schema.tables',
      "WHERE table_schema = DATABASE() ORDER BY table_rows DESC;",
    ],
    sampleResultMeta: 'MariaDB Async · Catalog introspection active',
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    shortName: 'SQLite',
    category: 'edge',
    categoryLabel: 'Embedded Local DB',
    wireProtocol: 'Direct libsqlite3 Bundled Engine',
    rustCrate: 'rusqlite · bundled',
    authModes: 'Local Database File · Read-Only Guard',
    accentHex: '#A78BFA',
    summary:
      'Open local `.db` and `.sqlite` database files directly with zero external runtime setup, inspect pragmas, tables, and indexes, and edit cells with instant SQL diff preview.',
    workbenchFeature: 'Direct file picker, bundled driver & instant schema refresh',
    sampleLabel: 'sqlite/local-app.sql',
    sampleQuery: [
      'PRAGMA table_list;',
      'SELECT name, type, tbl_name FROM sqlite_master',
      'WHERE sql IS NOT NULL ORDER BY type, name;',
    ],
    sampleResultMeta: 'Bundled rusqlite · Zero network dependency',
  },
  {
    id: 'turso',
    name: 'Turso / libSQL',
    shortName: 'libSQL',
    category: 'edge',
    categoryLabel: 'Edge Distributed SQL',
    wireProtocol: 'libSQL Remote HTTPS / Hrana + Local Mode',
    rustCrate: 'libsql · remote + tls',
    authModes: 'Auth Token · TLS · Read-Only Lock',
    accentHex: '#2DD4BF',
    summary:
      'Connect to remote Turso / sqld databases with token authentication or open local libSQL database files through the same unified table grid and DDL inspector.',
    workbenchFeature: 'Token-authenticated libSQL console & inline table editing',
    sampleLabel: 'libsql/workspaces.sql',
    sampleQuery: [
      'SELECT id, slug, plan, updated_at',
      'FROM workspaces ORDER BY updated_at DESC LIMIT 50;',
    ],
    sampleResultMeta: 'libSQL · Schema & row grid synced',
  },
  {
    id: 'duckdb',
    name: 'DuckDB',
    shortName: 'DuckDB',
    category: 'analytical',
    categoryLabel: 'Embedded OLAP',
    wireProtocol: 'Bundled In-Process Columnar DuckDB Engine',
    rustCrate: 'duckdb · bundled',
    authModes: 'Local Analytical File / Parquet · Read-Only Option',
    accentHex: '#FACC15',
    summary:
      'Run fast analytical queries against DuckDB database files, Parquet datasets, and CSVs locally right inside Kosh without spinning up external warehouse processes.',
    workbenchFeature: 'Local Parquet/DuckDB browser, type colors & macro DDL',
    sampleLabel: 'olap/parquet-rollups.sql',
    sampleQuery: [
      'SELECT date_trunc(\'hour\', event_ts) AS hr, count(*) AS events',
      'FROM read_parquet(\'./events/*.parquet\')',
      'GROUP BY hr ORDER BY hr DESC LIMIT 48;',
    ],
    sampleResultMeta: 'Bundled DuckDB · Columnar execution',
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    shortName: 'MongoDB',
    category: 'keyvalue',
    categoryLabel: 'Document Store',
    wireProtocol: 'MongoDB Wire Protocol + BSON + Atlas SRV',
    rustCrate: 'mongodb · rustls-tls',
    authModes: 'Atlas SRV / SCRAM · TLS · Read-Only Mode',
    accentHex: '#34D399',
    summary:
      'Inspect MongoDB databases, collections, sampled document fields, and indexes, run JSON find/aggregate commands, and view `createCollection` + `$jsonSchema` specifications in the DDL tab.',
    workbenchFeature: 'Collection & index tree, JSON Cell Inspector & $jsonSchema DDL',
    sampleLabel: 'mongodb/find-ledger.json',
    sampleQuery: [
      '{',
      '  "find": "bank_ledger_meta",',
      '  "filter": {},',
      '  "limit": 50',
      '}',
    ],
    sampleResultMeta: 'MongoDB · Collection validator & indexes mapped',
  },
  {
    id: 'redis',
    name: 'Redis',
    shortName: 'Redis',
    category: 'keyvalue',
    categoryLabel: 'In-Memory Store',
    wireProtocol: 'RESP2 / RESP3 Async Connection + rustls',
    rustCrate: 'redis · tokio-rustls-comp',
    authModes: 'ACL Username / Password · TLS · Read-Only Lock',
    accentHex: '#F87171',
    summary:
      'Scan logical keyspaces grouped cleanly by prefix patterns, inspect key types and TTLs, and run native Redis commands directly from the command console.',
    workbenchFeature: 'Pattern-grouped Keyspace Explorer & structured value inspector',
    sampleLabel: 'redis/keyspace-scan.cmd',
    sampleQuery: [
      'SCAN 0 MATCH session:* COUNT 100',
      'TYPE session:active',
      'TTL session:active',
    ],
    sampleResultMeta: 'Redis · Non-blocking keyspace pattern browser',
  },
  {
    id: 'valkey',
    name: 'Valkey',
    shortName: 'Valkey',
    category: 'keyvalue',
    categoryLabel: 'In-Memory Store',
    wireProtocol: 'RESP3 Async Multiplexer + rustls',
    rustCrate: 'redis · tokio-rustls-comp',
    authModes: 'ACL v2 Credentials · TLS · Read-Only Mode',
    accentHex: '#60A5FA',
    summary:
      'Dedicated Valkey connection support with logical DB enumeration, key pattern inspection, and interactive JSON/text inspection.',
    workbenchFeature: 'Keyspace pattern grouping, command console & JSON tree viewer',
    sampleLabel: 'valkey/cache-inspect.cmd',
    sampleQuery: [
      'SCAN 0 MATCH cache:* COUNT 100',
      'INFO keyspace',
    ],
    sampleResultMeta: 'Valkey · RESP3 multiplexed session',
  },
  {
    id: 'clickhouse',
    name: 'ClickHouse',
    shortName: 'ClickHouse',
    category: 'analytical',
    categoryLabel: 'Analytical OLAP',
    wireProtocol: 'ClickHouse Client Protocol + LZ4 + rustls',
    rustCrate: 'clickhouse · lz4 + rustls-tls-ring',
    authModes: 'User/Password · HTTPS/TLS · Read-Only Guard',
    accentHex: '#FBBF24',
    summary:
      'Browse ClickHouse databases and MergeTree tables, preview table DDL with `ENGINE = MergeTree() ORDER BY (...)`, and stream wide telemetry query results into a typed grid.',
    workbenchFeature: 'MergeTree DDL synthesis & typed numeric/timestamp alignment',
    sampleLabel: 'olap/clickhouse-spans.sql',
    sampleQuery: [
      'SELECT toStartOfMinute(timestamp) AS bucket, count() AS spans',
      'FROM otel.traces WHERE timestamp > now() - INTERVAL 1 HOUR',
      'GROUP BY bucket ORDER BY bucket DESC LIMIT 100;',
    ],
    sampleResultMeta: 'ClickHouse LZ4 · Typed grid columns rendered',
  },
  {
    id: 'mssql',
    name: 'SQL Server',
    shortName: 'MSSQL',
    category: 'relational',
    categoryLabel: 'Relational SQL',
    wireProtocol: 'Native TDS 7.x / 8.0 over rustls',
    rustCrate: 'tiberius · tds80 + rustls',
    authModes: 'SQL Auth · TLS Encryption · Trust Cert Toggle',
    accentHex: '#EF4444',
    summary:
      'Pure-Rust TDS driver for Microsoft SQL Server: browse schemas (`dbo`), tables, views, columns, and keys without installing ODBC or JDBC packages.',
    workbenchFeature: 'Zero-ODBC TDS wire driver & schema-scoped table explorer',
    sampleLabel: 'tsql/sys-tables.sql',
    sampleQuery: [
      'SELECT TOP (50) s.name AS schema_name, t.name AS table_name',
      'FROM sys.tables t',
      'JOIN sys.schemas s ON s.schema_id = t.schema_id ORDER BY t.name;',
    ],
    sampleResultMeta: 'Tiberius TDS · Schema objects loaded',
  },
  {
    id: 's3',
    name: 'Amazon S3',
    shortName: 'S3',
    category: 'storage',
    categoryLabel: 'Object storage',
    wireProtocol: 'S3 REST API over HTTPS',
    rustCrate: 'rusty-s3',
    authModes: 'Access key ID and secret access key, or public access',
    accentHex: '#65A30D',
    summary:
      'Browse a general purpose bucket on Amazon S3 or a compatible endpoint. Scope a connection to a prefix and preview text without downloading an entire large object.',
    workbenchFeature: 'Read-only object listings and text previews in one bucket',
    sampleLabel: 'S3 console',
    sampleQuery: ['LIST'],
    sampleResultMeta: 'Object keys under the saved prefix',
  },
  ...installedServices.map((id): DatabaseEngineSpec => ({
    id, name: services[id], shortName: services[id],
    category: 'service', categoryLabel: 'Read-only service', rustCrate: 'reqwest',
    sampleLabel: 'Console', ...serviceSpecs[id],
  })),
];

export function filterDatabaseEngines(category: EngineCategory): DatabaseEngineSpec[] {
  if (category === 'all') {
    return DATABASE_ENGINES;
  }
  return DATABASE_ENGINES.filter((engine) => engine.category === category);
}

export function getDatabaseEngineById(id: EngineId): DatabaseEngineSpec {
  return DATABASE_ENGINES.find((engine) => engine.id === id) || DATABASE_ENGINES[0];
}

export function computeDbOrbitalPose(params: {
  index: number;
  total: number;
  elapsed: number;
  morph: number;
  explode: number;
}): { x: number; y: number; z: number; scale: number } {
  const { index, total, elapsed, morph, explode } = params;
  const phase = (index / Math.max(total, 1)) * Math.PI * 2;
  const tilt = (index % 2 === 0 ? 1 : -1) * (0.42 + 0.14 * Math.sin(morph + index));
  const angle = phase + elapsed * (0.26 + (morph / 3) * 0.14);
  const radius = 1.56 + explode * 0.72 + Math.sin(elapsed * 0.9 + index * 1.4) * 0.14;

  const rawX = Math.cos(angle) * radius;
  const rawZ = Math.sin(angle) * radius;
  const rawY = Math.sin(angle * 1.5 + morph * 1.2 + index) * (0.48 + explode * 0.35);

  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  return {
    x: rawX,
    y: rawY * cosT - rawZ * sinT,
    z: rawY * sinT + rawZ * cosT,
    scale: 0.32 + 0.04 * Math.sin(elapsed * 2 + index),
  };
}

export interface HeroOrbitPlacement {
  engineId: EngineId;
  ringIndex: 0 | 1 | 2;
  angleRad: number;
  baseScale: number;
}

export const HERO_ORBIT_RINGS = [
  {
    ringIndex: 0 as const,
    radius: 1.92,
    scale: 1.0,
    tilt: [Math.PI * 0.4, 0.25, 0.14] as const,
    speed: 0.22,
    color: '#94A3B8',
    opacity: 0.2,
  },
  {
    ringIndex: 1 as const,
    radius: 1.92,
    scale: 1.14,
    tilt: [-Math.PI * 0.34, 0.6, 0.2] as const,
    speed: -0.18,
    color: '#5b7cfa',
    opacity: 0.34,
  },
  {
    ringIndex: 2 as const,
    radius: 1.92,
    scale: 1.28,
    tilt: [Math.PI * 0.16, -0.4, 0.52] as const,
    speed: 0.15,
    color: '#34d399',
    opacity: 0.22,
  },
];

export function getHeroOrbitIconPlacements(): HeroOrbitPlacement[] {
  const ringCount = HERO_ORBIT_RINGS.length;
  return DATABASE_ENGINES.map((engine, i) => {
    const ring = HERO_ORBIT_RINGS[i % ringCount];
    const slot = Math.floor(i / ringCount);
    const slotCount = Math.ceil((DATABASE_ENGINES.length - ring.ringIndex) / ringCount);
    return {
      engineId: engine.id,
      ringIndex: ring.ringIndex,
      angleRad: ring.ringIndex * 0.55 + (slot / slotCount) * Math.PI * 2,
      baseScale: 0.24 / ring.scale,
    };
  });
}
