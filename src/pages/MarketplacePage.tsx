import { useState } from 'react';
import { ArrowDownToLine, ArrowUpRight, ChevronDown, CodeXml, Search, X } from 'lucide-react';
import { DatabaseEngineIcon } from '../components/DatabaseIcons';
import { SourceRegistry } from '../components/SourceRegistry';
import catalog from '../utils/catalog.json';
import { DATABASE_ENGINES } from '../utils/databaseEngines';
import { driverDownloads } from '../utils/driverDownloads';
import { INCLUDED_FAMILY, RELEASE_VERSION } from '../utils/osDetect';

const sections = [
  ['/marketplace', 'All'],
  ['/drivers', 'Drivers'],
  ['/extensions', 'Extensions & themes'],
] as const;

type Route = (typeof sections)[number][0];

export function MarketplacePage({ route }: { route: Route }) {
  const [query, setQuery] = useState('');
  const match = (...terms: string[]) => terms.join(' ').toLowerCase().includes(query.toLowerCase().trim());
  const drivers = route === '/extensions' ? [] : catalog.drivers.filter(d => {
    const engine = DATABASE_ENGINES.find(engine => engine.id === d.icon);
    return match(d.name, d.family, d.id, 'driver', engine?.categoryLabel ?? '', engine?.summary ?? '', engine?.sampleQuery.join(' ') ?? '', d.family === 's3' ? 'AWS bucket S3-compatible' : '');
  });
  const themes = route === '/drivers' ? [] : catalog.themes.filter(t => match(t.name, t.mode, 'theme'));
  const packs = route === '/drivers' ? [] : catalog.extensions.filter(p => match(p.name, p.description, 'extension'));
  const extras = route === '/drivers' ? [] : catalog.themePacks.filter(t => match(t.name, t.mode, t.description, 'theme'));
  const total = drivers.length + themes.length + packs.length + extras.length;
  const title = route === '/drivers' ? 'Database drivers' : route === '/extensions' ? 'Extensions & themes' : 'Marketplace';
  return (
    <article className="market mx-auto max-w-6xl px-5 pt-28 pb-28 md:px-10 md:pt-36">
      <div className="flex flex-wrap justify-between gap-3 items-center text-sm">
        <p className="hidden sm:block font-mono text-xs tracking-widest text-[var(--accent-bright)]">KOSH / CATALOG</p>
        <div className="flex flex-wrap items-center gap-x-4">
          <a href="/catalog.json" className="inline-flex min-h-9 items-center gap-1 hover:underline">Catalog JSON <ArrowUpRight size={15} aria-hidden="true" /></a>
          <a href="/registry.json" download="registry.json" className="inline-flex min-h-9 items-center gap-1 hover:underline">Registry JSON <ArrowDownToLine size={15} aria-hidden="true" /></a>
        </div>
      </div>
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.045em] sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-muted)]">
        {route === '/drivers' ? 'Choose a driver to see its protocol, connection options and downloads.' :
          route === '/extensions' ? 'Add reusable SQL snippets or choose a color scheme for your editor.' :
            'Find a driver, add SQL snippets or change your editor colors.'}
      </p>
      <SourceRegistry />
      <div className="mt-4 flex flex-col gap-5 border-b border-[var(--hairline)] sm:flex-row-reverse sm:items-center sm:justify-between">
        <label className="flex items-center gap-3 rounded-md border border-[var(--hairline-strong)] bg-[var(--surface)] px-3 focus-within:border-[var(--accent-bright)] sm:mb-3 sm:w-[18rem]">
          <Search size={17} className="text-[var(--ink-muted)]" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} className="w-full py-3 text-sm outline-none" placeholder="Search the catalog" aria-label="Search the catalog" />
        </label>
        <nav aria-label="Catalog" className="flex gap-4 sm:gap-7 text-sm font-medium">
          {sections.map(([url,label]) => <a key={url} href={url} aria-current={route === url ? 'page' : undefined} className="border-b-2 border-transparent pb-4 text-[var(--ink-muted)] hover:text-[var(--ink-strong)] aria-[current=page]:border-[var(--accent)] aria-[current=page]:text-[var(--ink-strong)]">{label}</a>)}
        </nav>
      </div>
      <p aria-live="polite" className="sr-only">{total} results</p>
      {total === 0 && <div className="py-16 text-center"><p>No matches for “{query}”</p><button className="mt-4 inline-flex items-center gap-2 underline" onClick={() => setQuery('')}><X size={14}/> Clear search</button></div>}
      {packs.map(p => (
        <section key={p.id} className="mt-9 grid items-start gap-6 border-b border-[var(--hairline)] pb-8 md:grid-cols-[1fr_1fr] md:gap-14">
          <div>
            <div className="flex items-center gap-3"><CodeXml className="text-[var(--accent-bright)]" /><h2 className="text-xl font-semibold">{p.name}</h2><span className="font-mono text-xs text-[var(--ink-muted)]">v{p.version}</span></div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">{p.description}</p>
            <div className="mt-5 flex flex-wrap gap-4 items-center text-sm">
              <a className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 font-medium text-[var(--cta-ink)]" href={p.path} download="extension.toml"><ArrowDownToLine size={16}/> Download manifest</a>
              <a href={`https://github.com/koshdb/plugin-${p.id}`} className="underline underline-offset-4">View source</a>
            </div>
            <details className="mt-4 text-sm"><summary className="cursor-pointer">Install and verify</summary>
              <p className="my-3 leading-relaxed">Save extension.toml in an empty folder. In Kosh, open Tools → Extensions &amp; Drivers and install that folder. The pack adds completions only. Replace the example names before running SQL.</p>
              <code className="block break-all text-xs text-[var(--ink-muted)]">SHA-256 {p.sha256}</code>
            </details>
          </div>
          <div className="overflow-hidden rounded-lg border border-[var(--hairline)] bg-[var(--surface)] font-mono text-xs">
            <div className="flex justify-between border-b border-[var(--hairline)] px-5 py-3 text-[var(--ink-muted)]"><span>{p.id === 'query-recipes' ? 'missing_match.sql' : 'duplicate_keys.sql'}</span><span>SQL</span></div>
            {p.id === 'query-recipes' ? <pre className="whitespace-pre-wrap break-words p-5 text-[13px] leading-6">{'SELECT parent.id\nFROM parent\nWHERE NOT EXISTS (\n  SELECT 1 FROM child WHERE child.parent_id = parent.id\n);'}</pre> :
            <pre className="whitespace-pre-wrap break-words p-5 text-[13px] leading-6"><span className="text-[var(--accent-bright)]">SELECT</span> column_name, COUNT(*) AS occurrences{'\n'}<span className="text-[var(--accent-bright)]">FROM</span> table_name{'\n'}<span className="text-[var(--accent-bright)]">GROUP BY</span> column_name{'\n'}<span className="text-[var(--accent-bright)]">HAVING</span> COUNT(*) &gt; 1;</pre>}
          </div>
        </section>
      ))}
      {drivers.length > 0 && <section className="mt-9">
        <h2 className="text-xl font-semibold">Drivers <span className="ml-2 font-mono text-sm text-[var(--ink-muted)]">{drivers.length}</span></h2>
        <p className="mt-2 mb-5 text-sm text-[var(--ink-muted)]">Choose New Connection in Kosh v{RELEASE_VERSION} to set up a database. Driver availability depends on your build.</p>
        {drivers.map(driver => {
          const engine = DATABASE_ENGINES.find(e => e.id === driver.icon)!;
          const downloads = driverDownloads(driver.family);
          return <details key={driver.id} className="group border-t border-[var(--hairline)]">
            <summary className="grid min-h-16 cursor-pointer list-none grid-cols-[28px_1fr_20px] items-center gap-4 hover:bg-[var(--surface)] sm:grid-cols-[28px_1fr_1fr_1fr_20px]">
              <span style={{color: engine.accentHex}}><DatabaseEngineIcon id={engine.id} className="size-6"/></span>
              <span className="font-medium">{driver.name}</span>
              <span className="hidden text-sm text-[var(--ink-muted)] sm:block">{engine.categoryLabel}</span>
              <span className="hidden font-mono text-xs text-[var(--ink-muted)] sm:block">{engine.rustCrate}</span>
              <ChevronDown size={16} className="group-open:rotate-180" />
            </summary>
            <div className="max-w-3xl pb-6 pl-11 text-sm leading-relaxed">
              <p>{engine.workbenchFeature}</p>
              {engine.category === 'service' && <p className="mt-2">
                Try <code>{engine.sampleQuery[0]}</code>. <a href="/docs#services" className="underline">Connection guide</a>
              </p>}
              {driver.family === 's3' && <p className="mt-2">
                Preview images, PDFs and media in Files. <a href="/docs#s3" className="underline">Connect an S3 bucket</a>
              </p>}
              <p className="mt-2 text-[var(--ink-muted)]">{engine.wireProtocol} · {engine.authModes}</p>
              <a className="mt-3 inline-flex gap-2 items-center text-[var(--accent-bright)]" href={`https://github.com/koshdb/driver-${driver.family}`}>Driver source <ArrowUpRight size={16}/></a>
              {driver.family === INCLUDED_FAMILY ? <p className="mt-2">Included in <a className="underline" href="/download">Kosh v{RELEASE_VERSION}</a>.</p> : downloads.length > 0 && <div className="mt-4">
                <h3 className="font-medium">Offline downloads · v{RELEASE_VERSION}</h3>
                <p className="my-2 text-[var(--ink-muted)]">Match your desktop version, system and processor. Keep the file name and verify the SHA-256 digest. In builds with manual installation, open Drivers → From file. Otherwise use New Connection to fetch the driver.</p>
                {downloads.map(d => <div key={d.file} className="border-t border-[var(--hairline)] py-3">
                  <a className="inline-flex items-center gap-2 font-medium hover:underline" href={d.url}><ArrowDownToLine size={16}/>{d.label} · {(d.size / 1048576).toFixed(1)} MiB</a>
                  <code className="mt-1 block break-all text-xs text-[var(--ink-muted)]">{d.hash}</code>
                </div>)}
              </div>}
            </div>
          </details>;
        })}
      </section>}
      {extras.length > 0 && <section className="mt-10 border-t border-[var(--hairline)] pt-8">
        <h2 className="text-xl font-semibold">Downloadable themes</h2>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">Use Themes → From file in builds that support theme packs. Choose the JSON file, then preview the theme before applying it.</p>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2">{extras.map(t => <li key={t.id} className="min-w-0">
          <div className="rounded-lg p-5 font-mono text-sm" style={{background: t.swatches[0], color: t.swatches[3]}}>
            <span style={{color: t.swatches[1]}}>SELECT</span> id, total<br/><span style={{color: t.swatches[1]}}>FROM</span> orders<br/><span style={{color: t.swatches[1]}}>LIMIT</span> <span style={{color: t.swatches[2]}}>25</span>;
          </div>
          <a className="my-3 inline-flex items-center gap-2 font-medium hover:underline" href={t.path} download={t.id + '.json'}><ArrowDownToLine size={16}/> {t.name} · {t.mode}</a>
          <p className="text-sm">{t.description}</p>
          <code className="mt-2 block break-all text-xs text-[var(--ink-muted)]">SHA-256 {t.sha256}</code>
        </li>)}</ul>
      </section>}
      {themes.length > 0 && <section className="mt-10 border-t border-[var(--hairline)] pt-8">
        <h2 className="text-xl font-semibold">Themes <span className="ml-2 font-mono text-sm text-[var(--ink-muted)]">{themes.length}</span></h2>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">In Kosh, search for a theme by name and press Enter to apply it.</p>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{themes.map(theme =>
          <li key={theme.id}>
            <div className="rounded-md border border-[var(--hairline-strong)] px-5 py-5 font-mono text-sm leading-6" style={{background: theme.swatches[0],color: theme.swatches[3]}}>
              <span style={{color:theme.swatches[1]}}>SELECT</span> id, name<br/><span style={{color:theme.swatches[1]}}>FROM</span> customers<br/><span style={{color:theme.swatches[1]}}>LIMIT</span> <span style={{color:theme.swatches[2]}}>25</span>;
            </div>
            <div className="mt-3 flex justify-between gap-2 text-sm"><span>{theme.name}</span><span className="text-[var(--ink-muted)] capitalize">{theme.mode}</span></div>
          </li>)}</ul>
      </section>}
    </article>
  );
}
