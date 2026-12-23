export interface PipelineChapter {
  id: string;
  indexLabel: string;
  shortLabel: string;
  topologyLabel: string;
  title: string;
  summary: string;
  detail: string;
  shaderMode: 'parse-helix' | 'columnar-cube' | 'torus-stream' | 'vault-geodesic';
  gpuBackendLabel: string;
  frameBudgetMs: number;
  memoryFootprintMb: number;
  drawCalls: number;
  morphTarget: number;
  conduitEnergy: number;
  cameraAzimuth: number;
  cameraElevation: number;
}

export const PIPELINE_CHAPTERS: PipelineChapter[] = [
  {
    id: 'scene-graph',
    indexLabel: '01',
    shortLabel: 'Wire Drivers',
    topologyLabel: 'Native Rust drivers',
    title: 'Native Async Protocol Drivers',
    summary: 'Unified async driver trait across SQL, OLAP, document, key-value, and object storage backends.',
    detail:
      'PostgreSQL (tokio-postgres), MySQL/MariaDB (mysql_async), MongoDB, ClickHouse, DuckDB, SQLite, libSQL, Redis/Valkey, SQL Server (tiberius), and Amazon S3 (rusty-s3) use the same async session interface.',
    shaderMode: 'parse-helix',
    gpuBackendLabel: 'database-drivers · rustls',
    frameBudgetMs: 1.2,
    memoryFootprintMb: 42,
    drawCalls: 11,
    morphTarget: 0.0,
    conduitEnergy: 0.45,
    cameraAzimuth: 0.35,
    cameraElevation: 0.25,
  },
  {
    id: 'metal-vulkan',
    indexLabel: '02',
    shortLabel: 'Virtual Grid',
    topologyLabel: 'Columnar Data Grid',
    title: 'Typed Virtualized Data Grid & Inspector',
    summary: 'Inspect wide result sets cleanly with staged edits, FK jumps, and per-type colors.',
    detail:
      'Uniform-list row virtualization renders only visible rows while keeping editable staging, column sorting, NULL pills, column type visibility toggles, and SQL diff preview synchronized.',
    shaderMode: 'columnar-cube',
    gpuBackendLabel: 'DataGridView · Inspector',
    frameBudgetMs: 1.8,
    memoryFootprintMb: 46,
    drawCalls: 8,
    morphTarget: 1.0,
    conduitEnergy: 0.82,
    cameraAzimuth: 1.25,
    cameraElevation: 0.4,
  },
  {
    id: 'damage-track',
    indexLabel: '03',
    shortLabel: 'GPUI Shaders',
    topologyLabel: 'GPU Surface Rendering',
    title: 'Direct Metal, Vulkan & DirectX 12 Rendering',
    summary: 'Desktop UI chrome, syntax-folded panes, and dock tabs drawn directly by GPUI.',
    detail:
      'Hardware-accelerated panel compositing, seamless tab surface painting, configurable corner radii, backdrop translucency/blur, and monitor-calibrated Dark, Light, and OLED palettes.',
    shaderMode: 'torus-stream',
    gpuBackendLabel: 'Metal 3 · Vulkan · DX12',
    frameBudgetMs: 2.1,
    memoryFootprintMb: 48,
    drawCalls: 6,
    morphTarget: 2.0,
    conduitEnergy: 1.0,
    cameraAzimuth: 2.15,
    cameraElevation: 0.2,
  },
  {
    id: 'native-binary',
    indexLabel: '04',
    shortLabel: 'Local Safety',
    topologyLabel: 'Local Preferences & Rhai',
    title: 'Local Profiles, Guardrails & Rhai Sandbox',
    summary: 'Environment badges, per-profile Read-Only locks, and declarative JSON + Rhai config.',
    detail:
      'Mark production connections Read-Only, preview every pending SQL mutation before commit, and customize keymaps, themes, and snippets in a bounded pure-Rust Rhai script sandbox.',
    shaderMode: 'vault-geodesic',
    gpuBackendLabel: 'preferences.json · Rhai',
    frameBudgetMs: 0.9,
    memoryFootprintMb: 39,
    drawCalls: 4,
    morphTarget: 3.0,
    conduitEnergy: 0.72,
    cameraAzimuth: 3.05,
    cameraElevation: 0.34,
  },
];

export interface InterpolatedPipelineState {
  activeIndex: number;
  chapterProgress: number;
  morph: number;
  conduitEnergy: number;
  cameraAzimuth: number;
  cameraElevation: number;
  frameBudgetMs: number;
}

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function clampMorph(value: number): number {
  const maxMorph = PIPELINE_CHAPTERS.length - 1;
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(maxMorph, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function computePipelineStateFromMorph(morphValue: number): InterpolatedPipelineState {
  const clampedMorph = clampMorph(morphValue);
  const maxIdx = PIPELINE_CHAPTERS.length - 1;
  const lowerIdx = Math.min(Math.floor(clampedMorph), maxIdx);
  const upperIdx = Math.min(lowerIdx + 1, maxIdx);
  const localT = lowerIdx === upperIdx ? 0 : clampedMorph - lowerIdx;
  const smoothT = localT * localT * (3 - 2 * localT);
  const from = PIPELINE_CHAPTERS[lowerIdx];
  const to = PIPELINE_CHAPTERS[upperIdx];
  const activeIndex = Math.min(Math.round(clampedMorph), maxIdx);

  return {
    activeIndex,
    chapterProgress: localT,
    morph: lerp(from.morphTarget, to.morphTarget, smoothT),
    conduitEnergy: lerp(from.conduitEnergy, to.conduitEnergy, smoothT),
    cameraAzimuth: lerp(from.cameraAzimuth, to.cameraAzimuth, smoothT),
    cameraElevation: lerp(from.cameraElevation, to.cameraElevation, smoothT),
    frameBudgetMs: Number(lerp(from.frameBudgetMs, to.frameBudgetMs, smoothT).toFixed(2)),
  };
}

export function computePipelineState(scrollProgress: number): InterpolatedPipelineState {
  const clamped = clamp01(scrollProgress);
  const maxIdx = PIPELINE_CHAPTERS.length - 1;
  return computePipelineStateFromMorph(clamped * maxIdx);
}

export function getSnapProgressForChapter(index: number): number {
  const maxIdx = PIPELINE_CHAPTERS.length - 1;
  const clampedIdx = Math.max(0, Math.min(maxIdx, Math.round(index)));
  return clampedIdx / maxIdx;
}
