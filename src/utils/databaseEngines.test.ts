import test from 'node:test';
import release from './latestRelease.json';
import assert from 'node:assert/strict';
import {
  DATABASE_ENGINES,
  computeDbOrbitalPose,
  filterDatabaseEngines,
  getDatabaseEngineById,
  getHeroOrbitIconPlacements,
} from './databaseEngines';

test('catalog includes all supported connections with non-empty wire specs', () => {
  const expectedIds = [
    'postgresql',
    'mysql',
    'mariadb',
    'sqlite',
    'turso',
    'duckdb',
    'mongodb',
    'redis',
    'valkey',
    'clickhouse',
    'mssql',
    's3',
    ...(/^0\.6\.[0-4]$/.test(release.version) ? [] : ['rabbitmq', 'jenkins', 'kubernetes']),
  ];
  assert.equal(DATABASE_ENGINES.length, expectedIds.length);
  for (const id of expectedIds) {
    const engine = DATABASE_ENGINES.find((item) => item.id === id);
    assert.ok(engine, `Missing engine: ${id}`);
    assert.ok(engine.wireProtocol.length > 5);
    assert.ok(engine.rustCrate.length > 3);
    assert.ok(engine.sampleQuery.length > 0);
  }
});

test('filterDatabaseEngines segments database and storage engines cleanly', () => {
  assert.equal(filterDatabaseEngines('all').length, DATABASE_ENGINES.length);
  assert.deepEqual(filterDatabaseEngines('storage').map(e => e.id), ['s3']);
  assert.deepEqual(
    filterDatabaseEngines('relational').map((e) => e.id),
    ['postgresql', 'mysql', 'mariadb', 'mssql'],
  );
  assert.deepEqual(
    filterDatabaseEngines('analytical').map((e) => e.id),
    ['duckdb', 'clickhouse'],
  );
  assert.deepEqual(
    filterDatabaseEngines('keyvalue').map((e) => e.id),
    ['mongodb', 'redis', 'valkey'],
  );
  assert.deepEqual(
    filterDatabaseEngines('edge').map((e) => e.id),
    ['sqlite', 'turso'],
  );
});

test('getDatabaseEngineById returns matching engine and falls back safely', () => {
  assert.equal(getDatabaseEngineById('valkey').name, 'Valkey');
  assert.equal(getDatabaseEngineById('turso').name, 'Turso / libSQL');
  assert.equal(getDatabaseEngineById('duckdb').category, 'analytical');
  assert.equal(getDatabaseEngineById('mssql').name, 'SQL Server');
});

test('computeDbOrbitalPose produces smooth finite 3D orbital coordinates that expand with explodeAmount', () => {
  const rest = computeDbOrbitalPose({ index: 0, total: DATABASE_ENGINES.length, elapsed: 1.2, morph: 1.0, explode: 0 });
  const expanded = computeDbOrbitalPose({ index: 0, total: DATABASE_ENGINES.length, elapsed: 1.2, morph: 1.0, explode: 1 });
  for (const v of [rest.x, rest.y, rest.z, rest.scale, expanded.x, expanded.y, expanded.z]) {
    assert.ok(Number.isFinite(v));
  }
  const distRest = Math.hypot(rest.x, rest.y, rest.z);
  const distExpanded = Math.hypot(expanded.x, expanded.y, expanded.z);
  assert.ok(distRest >= 1.3 && distRest <= 2.2);
  assert.ok(distExpanded > distRest);
});

test('getHeroOrbitIconPlacements places all engines across the 3 hero rings cleanly', () => {
  const placements = getHeroOrbitIconPlacements();
  assert.equal(placements.length, DATABASE_ENGINES.length);
  const placedIds = new Set(placements.map((p) => p.engineId));
  assert.equal(placedIds.size, DATABASE_ENGINES.length);
  const slots = new Set(placements.map(p => [p.ringIndex, p.angleRad].join('/')));
  assert.equal(slots.size, placements.length);
  const ringsUsed = new Set(placements.map((p) => p.ringIndex));
  assert.deepEqual([...ringsUsed].sort(), [0, 1, 2]);
  for (const p of placements) {
    assert.ok(Number.isFinite(p.angleRad));
    assert.ok(p.baseScale > 0);
  }
});
