import { useState } from 'react';
import { ArrowRight, Layers, Lock, RefreshCw, Sparkles, Users } from 'lucide-react';
import type { ProjectItem } from '../data/projects';

interface ProjectPreviewProps {
  project: ProjectItem;
}

export function ProjectPreview({ project }: ProjectPreviewProps) {
  const [imageError, setImageError] = useState(false);

  if (project.image && !imageError) {
    return (
      <figure className="overflow-hidden rounded-lg border border-line bg-card">
        <div className="aspect-[16/9] w-full overflow-hidden bg-subtle">
          <img
            src={project.image}
            alt={project.imageAlt}
            loading="lazy"
            decoding="async"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-top"
          />
        </div>
      </figure>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-lg border border-line bg-card"
      role="img"
      aria-label={`${project.imageAlt} (placeholder layout — replace with screenshot at ${project.placeholderHint})`}
    >
      <div className="flex items-center justify-between border-b border-line bg-subtle/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full border border-line-strong" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full border border-line-strong" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full border border-line-strong" aria-hidden="true" />
          <span className="ml-2 font-mono text-[11px] tracking-wide text-ink-muted">
            {project.placeholderKind === 'kanban' ? 'verb-studio / sprint-board' : 'bell2bite / ecosystem-map'}
          </span>
        </div>
        <span className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
          {project.placeholderKind === 'kanban' ? 'System Preview' : 'Ecosystem Overview'}
        </span>
      </div>

      <div className="placeholder-grid relative p-5 sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-card/75" aria-hidden="true" />
        <div className="relative">
          {project.placeholderKind === 'kanban' ? <KanbanWireframe /> : <EcosystemWireframe />}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-subtle/40 px-4 py-2 font-mono text-[11px] text-ink-muted">
        <span>{project.placeholderKind === 'kanban' ? 'Sprint board architecture view' : 'Connected module data-flow view'}</span>
        <span>System schematic</span>
      </div>
    </div>
  );
}

function KanbanWireframe() {
  const columns = [
    { name: 'Backlog', count: '04', cards: ['API schema migration', 'Redis TTL policy'] },
    { name: 'In Sprint', count: '03', cards: ['Optimistic lock retry', 'Activity log stream'] },
    { name: 'Verified', count: '06', cards: ['CORS staging rules', 'CI deploy pipeline'] },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-card px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-medium text-ink">Sprint 12</span>
          <span className="h-3.5 w-px bg-line" aria-hidden="true" />
          <span className="font-mono text-[11px] text-ink-muted">PostgreSQL · Redis · AWS RDS</span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px] text-accent">
          <span className="inline-flex items-center gap-1">
            <Lock className="h-3 w-3" aria-hidden="true" />
            @Version
          </span>
          <span className="inline-flex items-center gap-1">
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Cache-Aside
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {columns.map((col, idx) => (
          <div key={col.name} className="rounded-md border border-line bg-bg/90 p-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] font-medium tracking-wider text-ink uppercase">
                {col.name}
              </span>
              <span className="font-mono text-[10px] text-ink-muted tabular-nums">{col.count}</span>
            </div>
            <div className="space-y-2">
              {col.cards.map((card, cardIdx) => (
                <div
                  key={card}
                  className={`rounded border bg-card p-2.5 ${
                    idx === 1 && cardIdx === 0 ? 'border-accent/50' : 'border-line'
                  }`}
                >
                  <p className="text-xs font-medium text-ink">{card}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="h-1.5 w-10 rounded-full bg-line" aria-hidden="true" />
                    <span className="font-mono text-[10px] text-ink-muted tabular-nums">
                      VRB-{idx + 1}0{cardIdx + 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EcosystemWireframe() {
  const nodes = [
    {
      code: 'A',
      title: 'Bell2Bite',
      detail: 'Time, budget & pickup-aware discovery',
      icon: Layers,
    },
    {
      code: 'B',
      title: 'Afterclass',
      detail: 'Open Tables & social dining groups',
      icon: Users,
    },
    {
      code: 'C',
      title: 'CraveGraph',
      detail: 'Consented aggregate demand insights',
      icon: Sparkles,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center">
        {nodes.map((node, i) => {
          const Icon = node.icon;
          return (
            <div key={node.code} className="contents">
              <div className="rounded-md border border-line bg-card p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium text-accent">
                    MODULE {node.code}
                  </span>
                  <Icon className="h-4 w-4 text-ink-muted" aria-hidden="true" strokeWidth={1.6} />
                </div>
                <p className="text-sm font-semibold tracking-tight text-ink">{node.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{node.detail}</p>
              </div>
              {i < nodes.length - 1 && (
                <div className="flex justify-center py-0.5 md:px-1" aria-hidden="true">
                  <ArrowRight className="h-4 w-4 rotate-90 text-accent/70 md:rotate-0" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed border-line-strong bg-bg/90 px-4 py-2.5 font-mono text-[11px] text-ink-muted">
        <span>Shared Contracts · Fastify + FastAPI</span>
        <span>Transactional Outbox · Consent Layer · PostgreSQL + Redis</span>
      </div>
    </div>
  );
}
