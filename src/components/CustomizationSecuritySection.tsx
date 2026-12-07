import { useState } from 'react';
import { Check, Copy, Eye, LayoutGrid, Lock, Palette, ShieldAlert, Sliders } from 'lucide-react';
import { SectionEyebrow, SectionShell } from './SectionShell';

type LayoutPresetId = 'datagrip-studio' | 'vscode-minimal' | 'side-by-side';
type DisplayThemeId = 'true-black-oled' | 'modern-dark' | 'daylight-crisp' | 'paper-soft';
type SafetyPostureId = 'read-only-prod' | 'tls-require' | 'dev-mutable';

const LAYOUT_PRESETS: { id: LayoutPresetId; label: string; summary: string }[] = [
  {
    id: 'datagrip-studio',
    label: 'Studio Dock',
    summary: 'Explorer left, SQL editor top-center, Data Grid below, and Inspector / DDL right.',
  },
  {
    id: 'vscode-minimal',
    label: 'Minimal Split',
    summary: 'Compact Explorer beside full-height SQL console and stacked Data Grid.',
  },
  {
    id: 'side-by-side',
    label: 'Side-by-Side',
    summary: 'Query editor and tabular Data Grid placed cleanly beside one another.',
  },
];

const THEME_PRESETS: { id: DisplayThemeId; label: string; badge: string }[] = [
  { id: 'true-black-oled', label: 'True Black (OLED)', badge: 'OLED #000000' },
  { id: 'modern-dark', label: 'Modern Dark', badge: 'Balanced IPS' },
  { id: 'daylight-crisp', label: 'Daylight Crisp', badge: 'Bright Sun' },
  { id: 'paper-soft', label: 'Soft Paper', badge: 'Warm Eye-Care' },
];

const SAFETY_POSTURES: {
  id: SafetyPostureId;
  label: string;
  badgeColor: string;
  summary: string;
  envLabel: string;
  tlsLabel: string;
}[] = [
  {
    id: 'read-only-prod',
    label: 'Prod Read-Only Lock',
    badgeColor: '#F87171',
    summary: 'Marks the profile PROD + Read-Only so accidental edits and destructive writes are blocked.',
    envLabel: 'PROD · Read-Only',
    tlsLabel: 'require',
  },
  {
    id: 'tls-require',
    label: 'Staging + Rustls TLS',
    badgeColor: '#5B7CFA',
    summary: 'Requires pure-Rust TLS verification via rustls + webpki-roots with staged SQL diffs.',
    envLabel: 'STAGING · Staged Diff',
    tlsLabel: 'require',
  },
  {
    id: 'dev-mutable',
    label: 'Local Dev Sandbox',
    badgeColor: '#34D399',
    summary: 'Allows inline grid edits, cell inspector staging, and rapid local schema iteration.',
    envLabel: 'LOCAL · Editable Grid',
    tlsLabel: 'prefer',
  },
];

export function CustomizationSecuritySection() {
  const [layoutPreset, setLayoutPreset] = useState<LayoutPresetId>('datagrip-studio');
  const [themePreset, setThemePreset] = useState<DisplayThemeId>('true-black-oled');
  const [safetyPosture, setSafetyPosture] = useState<SafetyPostureId>('read-only-prod');
  const [showColumnTypes, setShowColumnTypes] = useState(true);
  const [pinSerialColumn, setPinSerialColumn] = useState(true);
  const [copiedPrefs, setCopiedPrefs] = useState(false);

  const activeLayout = LAYOUT_PRESETS.find((l) => l.id === layoutPreset) || LAYOUT_PRESETS[0];
  const activeTheme = THEME_PRESETS.find((t) => t.id === themePreset) || THEME_PRESETS[0];
  const activeSafety =
    SAFETY_POSTURES.find((s) => s.id === safetyPosture) || SAFETY_POSTURES[0];

  const liveJson = JSON.stringify(
    {
      active_theme_id: activeTheme.id,
      layout_preset: activeLayout.id,
      show_column_types: showColumnTypes,
      pin_serial_column: pinSerialColumn,
      explorer_detailed: true,
      ui_font_family: 'IBM Plex Sans',
      mono_font_family: 'Lilex',
      auto_check_updates: true,
      connection: {
        environment: activeSafety.envLabel.split(' ')[0],
        read_only: safetyPosture === 'read-only-prod',
        tls_mode: activeSafety.tlsLabel,
      },
    },
    null,
    2,
  );

  const handleCopyPrefs = async () => {
    try {
      await navigator.clipboard.writeText(liveJson);
    } catch {
      // Clipboard fallback
    }
    setCopiedPrefs(true);
    window.setTimeout(() => setCopiedPrefs(false), 1600);
  };

  return (
    <SectionShell id="security" rulerLabel="CUSTOMIZE">
      <SectionEyebrow
        index="02"
        label="Customize Studio & Controls"
        annotation="19 display themes · Grid type styling · Local safety guards"
      />

      <div className="px-6 py-20 sm:px-10 md:py-24 lg:px-12">
        <div className="mb-14 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              data-reveal
              className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-strong)] sm:text-4xl lg:text-[42px] lg:leading-[1.1]"
            >
              Every panel, color, and column{' '}
              <span className="text-[var(--success)]">adapted to your display.</span>
            </h2>
          </div>
          <p data-reveal className="max-w-md text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
            Configure dockable panels, pitch-black OLED and daylight themes, per-type Data Grid colors
            and alignment, column type headers, and Read-Only production locks directly inside the IDE.
          </p>
        </div>

        <div className="relative border border-[var(--hairline-strong)] bg-[var(--surface)]">
          <span aria-hidden="true" className="grid-crosshair -top-[4px] -left-[4px]" />
          <span aria-hidden="true" className="grid-crosshair -top-[4px] -right-[4px]" />
          <span aria-hidden="true" className="grid-crosshair -bottom-[4px] -left-[4px]" />
          <span aria-hidden="true" className="grid-crosshair -bottom-[4px] -right-[4px]" />

          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--hairline)]">
            {/* Controls + Live preferences.json Preview */}
            <div className="p-7 sm:p-9 lg:col-span-5 flex flex-col justify-between gap-7 bg-[var(--surface-sunken)]">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-strong)] mb-2.5">
                    <LayoutGrid className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Dockable Workspace Layout</span>
                  </div>
                  <div
                    role="group"
                    aria-label="Workspace layout preset"
                    className="grid grid-cols-1 sm:grid-cols-3 border border-[var(--hairline)] bg-[var(--canvas)]"
                  >
                    {LAYOUT_PRESETS.map((preset) => {
                      const active = layoutPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setLayoutPreset(preset.id)}
                          className={`px-3 py-2.5 font-mono text-[11px] text-left sm:text-center border-b sm:border-b-0 sm:border-r last:border-b-0 last:border-r-0 border-[var(--hairline)] transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                              : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-strong)] mb-2.5">
                    <Palette className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Monitor &amp; Lighting Theme</span>
                  </div>
                  <div
                    role="group"
                    aria-label="Monitor display theme"
                    className="grid grid-cols-2 border border-[var(--hairline)] bg-[var(--canvas)]"
                  >
                    {THEME_PRESETS.map((item) => {
                      const active = themePreset === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setThemePreset(item.id)}
                          className={`px-3 py-2.5 font-mono text-[11px] border-b border-r border-[var(--hairline)] transition-colors cursor-pointer text-left ${
                            active
                              ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                              : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live DataGrid header toggles */}
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-strong)] mb-2.5">
                    <Eye className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                    <span>Data Grid Header Toggles</span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      aria-pressed={showColumnTypes}
                      onClick={() => setShowColumnTypes((v) => !v)}
                      className={`px-3.5 py-2 border font-mono text-[11px] transition-colors cursor-pointer ${
                        showColumnTypes
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-strong)] font-semibold'
                          : 'border-[var(--hairline)] bg-[var(--canvas)] text-[var(--ink-muted)]'
                      }`}
                    >
                      Column Types: {showColumnTypes ? 'Visible' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      aria-pressed={pinSerialColumn}
                      onClick={() => setPinSerialColumn((v) => !v)}
                      className={`px-3.5 py-2 border font-mono text-[11px] transition-colors cursor-pointer ${
                        pinSerialColumn
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-strong)] font-semibold'
                          : 'border-[var(--hairline)] bg-[var(--canvas)] text-[var(--ink-muted)]'
                      }`}
                    >
                      Pin Sl. No. (#): {pinSerialColumn ? 'Pinned' : 'Scrollable'}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-strong)] mb-2.5">
                    <Lock className="h-3.5 w-3.5 text-[var(--warning)]" aria-hidden="true" />
                    <span>Connection Guardrails</span>
                  </div>
                  <div
                    role="group"
                    aria-label="Connection guardrail"
                    className="grid grid-cols-1 gap-px border border-[var(--hairline)] bg-[var(--hairline)]"
                  >
                    {SAFETY_POSTURES.map((posture) => {
                      const active = safetyPosture === posture.id;
                      return (
                        <button
                          key={posture.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSafetyPosture(posture.id)}
                          className={`flex items-start justify-between gap-3 p-4 text-left transition-colors cursor-pointer ${
                            active ? 'bg-[var(--surface-elevated)]' : 'bg-[var(--canvas)] hover:bg-[var(--surface)]'
                          }`}
                        >
                          <div>
                            <div className="font-mono text-xs font-semibold text-[var(--ink-strong)]">
                              {posture.label}
                            </div>
                            <div className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                              {posture.summary}
                            </div>
                          </div>
                          <span
                            className="mt-1 h-2.5 w-2.5 shrink-0"
                            style={{
                              backgroundColor: active ? posture.badgeColor : 'var(--hairline-strong)',
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="border border-[var(--hairline)] bg-[var(--code-bg)] p-4">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--hairline)]">
                  <span className="font-mono text-[11px] text-[var(--ink-faint)]">
                    preferences.json preview
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPrefs}
                    className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] transition-colors cursor-pointer"
                  >
                    {copiedPrefs ? (
                      <>
                        <Check className="h-3 w-3 text-[var(--success)]" aria-hidden="true" />
                        <span className="text-[var(--success)]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy JSON</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-3 overflow-x-auto font-mono text-[11.5px] leading-[1.6] text-[var(--ink)]">
                  <code>{liveJson}</code>
                </pre>
              </div>
            </div>

            {/* Interactive Workbench Mockup */}
            <div className="p-7 sm:p-9 lg:col-span-7 flex flex-col justify-between bg-[var(--canvas)]">
              <div className="border border-[var(--hairline-strong)] bg-[var(--surface)]">
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 font-mono text-[11px]"
                  style={{ borderColor: activeSafety.badgeColor }}
                >
                  <div className="flex items-center gap-2 text-[var(--ink-strong)]">
                    <Sliders className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>orders-db · postgresql+rustls · {activeTheme.badge}</span>
                  </div>
                  <span
                    className="font-semibold uppercase tracking-wider"
                    style={{ color: activeSafety.badgeColor }}
                  >
                    {activeSafety.envLabel}
                  </span>
                </div>

                <div className="flex min-h-[320px]">
                  <div
                    aria-hidden="true"
                    className="hidden md:flex w-8 shrink-0 items-center justify-center border-r border-[var(--hairline)] bg-[var(--surface-sunken)] py-3"
                  >
                    <span className="vertical-rail-text font-mono text-[9.5px] tracking-[0.22em] text-[var(--ink-faint)] uppercase">
                      GPUI WORKSPACE // <span className="text-[var(--success)]">{activeTheme.label}</span>
                    </span>
                  </div>

                  <div className="grid flex-1 min-w-0 grid-cols-12 divide-x divide-[var(--hairline)] font-mono text-xs">
                    {layoutPreset === 'datagrip-studio' && (
                      <div className="col-span-4 hidden sm:block p-4 space-y-2.5 text-[var(--ink-muted)] bg-[var(--canvas)]">
                        <div className="text-[var(--ink-strong)] font-semibold">public (18)</div>
                        <div className="pl-2 text-[var(--accent)]">▸ orders</div>
                        <div className="pl-2 text-[var(--ink)]">▸ customers</div>
                        <div className="pl-2">▸ invoices</div>
                        <div className="pl-2">▸ views</div>
                        <div className="pt-3 text-[var(--ink-strong)] font-semibold">assist (Mongo)</div>
                        <div className="pl-2 text-[var(--success)]">▸ bank_ledger_meta</div>
                      </div>
                    )}

                    <div
                      className={`${
                        layoutPreset === 'datagrip-studio'
                          ? 'col-span-12 sm:col-span-8'
                          : 'col-span-12'
                      } flex flex-col justify-between`}
                    >
                      <div
                        className={`grid ${
                          layoutPreset === 'side-by-side'
                            ? 'sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x'
                            : 'grid-cols-1 divide-y'
                        } divide-[var(--hairline)] flex-1`}
                      >
                        <div className="p-4 sm:p-5 space-y-2 text-[var(--ink)] bg-[var(--surface-sunken)]">
                          <div className="flex items-center justify-between text-[11px] text-[var(--ink-faint)]">
                            <span>01 · query_audit.sql</span>
                            <span className="text-[var(--success)]">Syntax checked</span>
                          </div>
                          <div className="pt-2 leading-relaxed text-[12px]">
                            <div>
                              <span className="text-[var(--accent)]">SELECT</span> id, customer_id, status
                            </div>
                            <div>
                              <span className="text-[var(--accent)]">FROM</span> public.orders
                            </div>
                            <div>
                              <span className="text-[var(--accent)]">ORDER BY</span> total_amount DESC{' '}
                              <span className="text-[var(--accent)]">LIMIT</span> 500;
                            </div>
                          </div>
                        </div>

                        <div className="p-4 sm:p-5 bg-[var(--canvas)] text-[11.5px]">
                          <div className="flex items-start justify-between text-[var(--ink-faint)] pb-2.5 border-b border-[var(--hairline)]">
                            <div className="flex gap-4">
                              {pinSerialColumn && <span className="text-[var(--ink-strong)]">#</span>}
                              <div>
                                <div className="text-[var(--ink-strong)] font-semibold">id</div>
                                {showColumnTypes && <div className="text-[10px] text-[var(--accent)]">INT8</div>}
                              </div>
                              <div>
                                <div className="text-[var(--ink-strong)] font-semibold">status</div>
                                {showColumnTypes && <div className="text-[10px] text-[var(--success)]">TEXT</div>}
                              </div>
                              <div>
                                <div className="text-[var(--ink-strong)] font-semibold">total</div>
                                {showColumnTypes && <div className="text-[10px] text-[var(--warning)]">NUMERIC</div>}
                              </div>
                            </div>
                            <span className="tabular-nums text-[var(--ink-strong)]">1.4 ms</span>
                          </div>
                          <div className="divide-y divide-[var(--hairline)] mt-1">
                            {[
                              ['1', '1042', 'paid', '428.00'],
                              ['2', '1043', 'pending', '195.50'],
                              ['3', '1044', 'paid', '910.25'],
                            ].map((row) => (
                              <div
                                key={row[0]}
                                className="flex items-center justify-between py-2.5 text-[var(--ink)] tabular-nums"
                              >
                                <div className="flex gap-4">
                                  {pinSerialColumn && <span className="text-[var(--ink-faint)]">{row[0]}</span>}
                                  <span className="text-[var(--accent)]">{row[1]}</span>
                                  <span className="text-[var(--success)]">{row[2]}</span>
                                </div>
                                <span className="text-right font-semibold text-[var(--warning)]">{row[3]}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] bg-[var(--surface-sunken)] px-4 py-2.5 text-[11px]">
                        <span className="text-[var(--ink-muted)]">Cmd/Ctrl+K Search · Cmd/Ctrl+Enter Run</span>
                        <span className="text-[var(--ink-faint)]">{activeLayout.label}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Three Clear Capabilities Cards */}
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="border border-[var(--hairline)] bg-[var(--surface)] p-5">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--ink-strong)]">
                    <Palette className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>OLED &amp; Daylight Themes</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    19 presets including pure #000000 OLED with crisp borders, warm low-blue night, and high-contrast light.
                  </p>
                </div>
                <div className="border border-[var(--hairline)] bg-[var(--surface)] p-5">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--ink-strong)]">
                    <ShieldAlert className="h-3.5 w-3.5 text-[var(--danger)]" aria-hidden="true" />
                    <span>Read-Only &amp; Diff Stage</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    Lock sensitive PROD profiles read-only and review generated SQL diffs before committing edits.
                  </p>
                </div>
                <div className="border border-[var(--hairline)] bg-[var(--surface)] p-5">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--ink-strong)]">
                    <Sliders className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                    <span>Type Styling &amp; Rhai</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    Configure per-type cell colors/alignment, hide column types on demand, and extend via sandboxed Rhai.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
