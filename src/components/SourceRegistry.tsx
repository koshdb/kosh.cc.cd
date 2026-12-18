import { useState } from 'react';
import { ArrowUpRight, ChevronDown, GitCommitHorizontal, GitPullRequest } from 'lucide-react';
import {
  isOfficialEntry, PERMISSION_LABELS, REGISTRY_REPOSITORY, SOURCE_REPOSITORIES, sourceCommit,
  type RegistryEntry, type RegistryIndex,
} from '../utils/registry';
import snapshot from '../utils/registry.json';

const { entries } = snapshot as RegistryIndex;
const link = 'inline-flex min-h-9 items-center gap-1 text-[var(--accent-bright)] hover:underline underline-offset-4';
const pageSize = 12;

function SourceGroup({ title, items }: { title: string; items: RegistryEntry[] }) {
  if (!items.length) return null;
  return (
    <section className="mt-4">
      <h3 className="pb-2 font-medium">{title}</h3>
      <div className="hidden grid-cols-[1.4fr_1fr_1.6fr_7rem] gap-4 py-2 text-xs text-[var(--ink-muted)] md:grid">
        <span>Source ID</span><span>Kind and version</span><span>Declared permissions</span><span>Commit</span>
      </div>
      {items.map(item => (
        <div key={item.id} className="grid items-center gap-1 border-t border-[var(--hairline)] py-3 text-sm sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1.6fr_7rem] md:gap-4 md:py-1">
          <p className="min-w-0 break-words font-medium">
            {item.name}
            <code className="block break-all text-xs font-normal text-[var(--ink-muted)]">{item.id}</code>
          </p>
          <p><span className="capitalize">{item.kind}</span> <span className="font-mono text-xs">v{item.version}</span></p>
          <p className="text-[var(--ink-muted)]">
            <span className="md:sr-only">Declared permissions · </span>
            {item.permissions.map(permission => PERMISSION_LABELS[permission]).join(', ') || 'None declared'}
          </p>
          <a className={link} href={sourceCommit(item)} aria-label={'View ' + item.id + ' at commit ' + item.revision} title={item.revision}>
            <GitCommitHorizontal size={16} aria-hidden="true" /><code className="text-xs">{item.revision.slice(0, 10)}</code>
          </a>
        </div>
      ))}
    </section>
  );
}

export function SourceRegistry() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const term = query.trim().toLowerCase();
  const matches = entries.filter(entry =>
    [entry.id, entry.kind, entry.name, entry.version, entry.revision, ...entry.permissions]
      .some(value => value.toLowerCase().includes(term)),
  );
  const visible = matches.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <details id="source-registry" className="group/sources mt-5 scroll-mt-24 text-sm">
      <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 font-medium text-[var(--accent-bright)] hover:underline">
        <GitPullRequest size={16} aria-hidden="true" /> Source registry &amp; contributions
        <ChevronDown size={16} aria-hidden="true" className="group-open/sources:rotate-180" />
      </summary>
      <div className="mt-2 border-y border-[var(--hairline)] py-5">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div>
            <h2 className="text-lg font-semibold">Registered sources</h2>
            <p className="mt-1 max-w-xl leading-relaxed text-[var(--ink-muted)]">
              Review the pinned code and permissions before use. A listing grants no access.
              Native programs can use the permissions of your account.
            </p>
          </div>
          <a className={link} href={REGISTRY_REPOSITORY + '/blob/main/CONTRIBUTING.md'}>
            Register a driver, plugin or package <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <nav aria-label="Source repositories" className="mt-1 flex flex-wrap items-center gap-x-5">
          <a className={link} href={SOURCE_REPOSITORIES.driver}>Drivers</a>
          <a className={link} href={SOURCE_REPOSITORIES.plugin}>Plugins</a>
          <a className={link} href={SOURCE_REPOSITORIES.package}>Packages</a>
          <a className={link} href={REGISTRY_REPOSITORY}>Registry</a>
        </nav>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input type="text" aria-label="Filter registered sources" placeholder="Filter by name, owner or permission"
            className="min-h-10 w-full max-w-sm rounded-md border border-[var(--hairline-strong)] bg-[var(--surface)] px-3"
            value={query} onChange={event => { setQuery(event.target.value); setPage(0); }} />
          <span aria-live="polite" className="text-[var(--ink-muted)]">
            {matches.length === 0 ? 'No sources found' : matches.length === 1 ? '1 source' : matches.length + ' sources'}
          </span>
          {matches.length > pageSize && <>
            <button className={link} disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
            <span>{page + 1} / {Math.ceil(matches.length / pageSize)}</span>
            <button className={link} disabled={(page + 1) * pageSize >= matches.length} onClick={() => setPage(page + 1)}>Next</button>
          </>}
        </div>
        <SourceGroup title="Official Kosh sources" items={visible.filter(isOfficialEntry)} />
        <SourceGroup title="Community sources" items={visible.filter(item => !isOfficialEntry(item))} />
      </div>
    </details>
  );
}
