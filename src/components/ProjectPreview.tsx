import { useState, type DragEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Layers,
  Lock,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import type { ProjectItem } from '../data/projects';

interface ProjectPreviewProps {
  project: ProjectItem;
}

type ColumnId = 'backlog' | 'sprint' | 'verified';

interface KanbanCard {
  id: string;
  key: string;
  title: string;
  column: ColumnId;
  highlight?: boolean;
}

const COLUMNS: { id: ColumnId; name: string }[] = [
  { id: 'backlog', name: 'Backlog' },
  { id: 'sprint', name: 'In Sprint' },
  { id: 'verified', name: 'Verified' },
];

const INITIAL_CARDS: KanbanCard[] = [
  { id: 'c1', key: 'VRB-101', title: 'API schema migration', column: 'backlog' },
  { id: 'c2', key: 'VRB-102', title: 'Redis TTL policy', column: 'backlog' },
  { id: 'c3', key: 'VRB-201', title: 'Optimistic lock retry', column: 'sprint', highlight: true },
  { id: 'c4', key: 'VRB-202', title: 'Activity log stream', column: 'sprint' },
  { id: 'c5', key: 'VRB-301', title: 'CORS staging rules', column: 'verified' },
  { id: 'c6', key: 'VRB-302', title: 'CI deploy pipeline', column: 'verified' },
];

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
    <div className="relative overflow-hidden rounded-lg border border-line bg-card">
      <div className="flex items-center justify-between border-b border-line bg-subtle/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full border border-line-strong" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full border border-line-strong" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full border border-line-strong" aria-hidden="true" />
          <span className="ml-2 font-mono text-[11px] tracking-wide text-ink-muted">
            {project.placeholderKind === 'kanban'
              ? 'verb-studio / sprint-board'
              : 'bell2bite / ecosystem-map'}
          </span>
        </div>
        <span className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
          {project.placeholderKind === 'kanban' ? 'Try Drag & Drop' : 'Ecosystem Overview'}
        </span>
      </div>

      <div className="placeholder-grid relative p-5 sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-card/75" aria-hidden="true" />
        <div className="relative">
          {project.placeholderKind === 'kanban' ? <InteractiveKanbanBoard /> : <EcosystemWireframe />}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-subtle/40 px-4 py-2 font-mono text-[11px] text-ink-muted">
        <span>
          {project.placeholderKind === 'kanban'
            ? 'Drag cards between columns or use arrow controls'
            : 'Connected module data-flow view'}
        </span>
        <span>
          {project.placeholderKind === 'kanban' ? 'Interactive Kanban demo' : 'System schematic'}
        </span>
      </div>
    </div>
  );
}

function InteractiveKanbanBoard() {
  const [cards, setCards] = useState<KanbanCard[]>(INITIAL_CARDS);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<ColumnId | null>(null);
  const [version, setVersion] = useState(1);
  const [lastActivity, setLastActivity] = useState(
    'Drag any task card across columns to simulate a persisted @Version update.'
  );

  const isDirty = cards.some(
    (card) => card.column !== INITIAL_CARDS.find((init) => init.id === card.id)?.column
  );

  const moveCard = (cardId: string, targetColumn: ColumnId) => {
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.column === targetColumn) return;

    const targetName = COLUMNS.find((col) => col.id === targetColumn)?.name ?? targetColumn;
    setCards((prev) =>
      prev.map((item) => (item.id === cardId ? { ...item, column: targetColumn } : item))
    );
    setVersion((v) => v + 1);
    setLastActivity(`Moved "${card.title}" (${card.key}) → ${targetName} · v${version + 1}`);
  };

  const stepCard = (card: KanbanCard, direction: -1 | 1) => {
    const currentIdx = COLUMNS.findIndex((c) => c.id === card.column);
    const nextCol = COLUMNS[currentIdx + direction];
    if (nextCol) {
      moveCard(card.id, nextCol.id);
    }
  };

  const handleDragStart = (event: DragEvent<HTMLDivElement>, cardId: string) => {
    setDraggedId(cardId);
    event.dataTransfer.setData('text/plain', cardId);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>, colId: ColumnId) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== colId) setDragOverCol(colId);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>, colId: ColumnId) => {
    event.preventDefault();
    const cardId = event.dataTransfer.getData('text/plain') || draggedId;
    if (cardId) {
      moveCard(cardId, colId);
    }
    setDraggedId(null);
    setDragOverCol(null);
  };

  const handleReset = () => {
    setCards(INITIAL_CARDS);
    setVersion(1);
    setLastActivity('Board reset to Sprint 12 baseline.');
  };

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
            @Version v{version}
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Cache-Aside
          </span>
          {isDirty && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded border border-line bg-bg px-2 py-0.5 text-[10px] font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink"
            >
              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {COLUMNS.map((col, colIndex) => {
          const colCards = cards.filter((c) => c.column === col.id);
          const isDropTarget = dragOverCol === col.id;

          return (
            <div
              key={col.id}
              data-kanban-column={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={() => {
                if (dragOverCol === col.id) setDragOverCol(null);
              }}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`min-h-[11rem] rounded-md border p-3 transition-colors ${
                isDropTarget
                  ? 'border-accent bg-accent-soft/50'
                  : 'border-line bg-bg/90'
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] font-medium tracking-wider text-ink uppercase">
                  {col.name}
                </span>
                <span
                  data-column-count={col.id}
                  className="font-mono text-[10px] text-ink-muted tabular-nums"
                >
                  {String(colCards.length).padStart(2, '0')}
                </span>
              </div>

              <div className="space-y-2">
                {colCards.length === 0 ? (
                  <p className="rounded border border-dashed border-line-strong px-2.5 py-4 text-center font-mono text-[10px] text-ink-muted">
                    Drop task here
                  </p>
                ) : (
                  colCards.map((card) => (
                    <div
                      key={card.id}
                      data-kanban-card={card.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, card.id)}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverCol(null);
                      }}
                      className={`group cursor-grab rounded border bg-card p-2.5 transition-all active:cursor-grabbing ${
                        draggedId === card.id
                          ? 'opacity-50 border-accent'
                          : card.highlight
                            ? 'border-accent/55 hover:border-accent'
                            : 'border-line hover:border-line-strong'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-ink">{card.title}</p>
                        <GripVertical
                          className="h-3.5 w-3.5 shrink-0 text-ink-muted/70"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-ink-muted tabular-nums">
                          {card.key}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => stepCard(card, -1)}
                            disabled={colIndex === 0}
                            aria-label={`Move ${card.title} left`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded border border-line bg-bg text-ink-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => stepCard(card, 1)}
                            disabled={colIndex === COLUMNS.length - 1}
                            aria-label={`Move ${card.title} right`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded border border-line bg-bg text-ink-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Live activity log strip */}
      <p
        aria-live="polite"
        data-kanban-log="true"
        className="truncate rounded-md border border-dashed border-line-strong bg-bg/90 px-3.5 py-2 font-mono text-[11px] text-ink-muted"
      >
        {lastActivity}
      </p>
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
