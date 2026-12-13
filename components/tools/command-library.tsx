'use client';

import { useEffect, useMemo, useState } from 'react';
import { Copy, Check, Star, Wand2, X, ChevronRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/tools/copy-button';
import {
  COMMAND_LIBRARY,
  LIBRARY_CATEGORIES,
  type LibraryEntry,
  type LibraryCategory,
} from '@/lib/commands/library';
import { MC_VERSIONS } from '@/lib/commands/minecraft-data';
import type { GiveDoc } from '@/lib/commands/give';
import type { SummonDoc } from '@/lib/commands/summon';
import type { TellrawDoc } from '@/lib/commands/tellraw';
import type { TitleDoc } from '@/lib/commands/title';

const FAVORITES_KEY = 'mch.library.favorites.v1';

function loadFavorites(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

interface CommandLibraryProps {
  onOpenInGenerator: (
    kind: 'give' | 'summon' | 'tellraw' | 'title',
    preset: Partial<GiveDoc> | Partial<SummonDoc> | Partial<TellrawDoc> | Partial<TitleDoc>
  ) => void;
}

export function CommandLibrary({ onOpenInGenerator }: CommandLibraryProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<LibraryCategory | 'All'>('All');
  const [version, setVersion] = useState<string>('All');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setFavorites(loadFavorites());
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // storage unavailable (private mode) — favorites just won't persist
      }
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COMMAND_LIBRARY.filter((e) => {
      if (onlyFavorites && !favorites.includes(e.id)) return false;
      if (category !== 'All' && e.category !== category) return false;
      if (version !== 'All' && !e.versions.includes(version)) return false;
      if (q && !e.name.toLowerCase().includes(q) && !e.description.toLowerCase().includes(q) && !e.syntax.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [search, category, version, onlyFavorites, favorites]);

  const selected = COMMAND_LIBRARY.find((e) => e.id === selectedId) ?? null;

  if (selected) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)} className="gap-1 text-secondary">
          <ChevronRight className="h-4 w-4 rotate-180" /> Back to library
        </Button>

        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">{selected.name}</h2>
              <p className="mt-1 text-sm text-secondary">{selected.description}</p>
              <p className="mt-2 text-xs text-secondary">
                Works on Java: {selected.versions.join(', ')}
              </p>
            </div>
            <button
              onClick={() => toggleFavorite(selected.id)}
              className="rounded-lg p-2 transition-colors hover:bg-accent"
              aria-label={favorites.includes(selected.id) ? 'Unfavorite' : 'Favorite'}
            >
              <Star
                className={`h-5 w-5 ${favorites.includes(selected.id) ? 'fill-warning text-warning' : 'text-secondary'}`}
              />
            </button>
          </div>

          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-[#0a0a0a] p-4 font-mono text-sm text-primary-light">
            {selected.syntax}
          </pre>

          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <CopyButton text={selected.syntax} label="Copy command" />
            {selected.generator && selected.preset && (
              <Button
                onClick={() => onOpenInGenerator(selected.generator!, selected.preset!)}
                className="gap-1.5 font-semibold"
              >
                <Wand2 className="h-4 w-4" />
                Open in Generator
              </Button>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold">Parameters</h3>
          <ul className="mt-3 space-y-2">
            {selected.parameters.map((p) => (
              <li key={p.name} className="text-sm">
                <code className="rounded bg-card-elevated px-1.5 py-0.5 font-mono text-xs text-primary-light">
                  {p.name}
                </code>
                <span className="ml-2 text-secondary">{p.explanation}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search commands…"
          className="flex-1"
        />
        <select
          value={version}
          onChange={(e) => setVersion(e.target.value)}
          className="rounded-md border border-border bg-card px-3 py-2 text-sm"
        >
          <option value="All">All versions</option>
          {MC_VERSIONS.map((v) => (
            <option key={v} value={v}>
              Java {v}
            </option>
          ))}
        </select>
        <Button
          variant={onlyFavorites ? 'default' : 'outline'}
          onClick={() => setOnlyFavorites((v) => !v)}
          className="gap-1.5 border-border"
        >
          <Star className={`h-4 w-4 ${onlyFavorites ? 'fill-current' : ''}`} />
          Favorites ({favorites.length})
        </Button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(['All', ...LIBRARY_CATEGORIES] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c as LibraryCategory | 'All')}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              category === c
                ? 'border-primary bg-primary/15 text-primary-light'
                : 'border-border text-secondary hover:border-primary/40 hover:text-foreground'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.map((entry) => (
          <LibraryCard
            key={entry.id}
            entry={entry}
            isFavorite={favorites.includes(entry.id)}
            onToggleFavorite={() => toggleFavorite(entry.id)}
            onOpen={() => setSelectedId(entry.id)}
          />
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary">
          No commands match your filters.
        </p>
      )}
    </div>
  );
}

function LibraryCard({
  entry,
  isFavorite,
  onToggleFavorite,
  onOpen,
}: {
  entry: LibraryEntry;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onOpen: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(entry.syntax);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="group relative flex flex-col rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/40">
      <button
        onClick={onToggleFavorite}
        className="absolute right-3 top-3 rounded p-1 text-secondary transition-colors hover:text-warning"
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Star className={`h-4 w-4 ${isFavorite ? 'fill-warning text-warning' : ''}`} />
      </button>
      <button onClick={onOpen} className="flex-1 text-left">
        <p className="pr-8 font-semibold">{entry.name}</p>
        <p className="mt-1 line-clamp-2 text-sm text-secondary">{entry.description}</p>
        <code className="mt-3 block truncate rounded bg-card-elevated px-2 py-1.5 font-mono text-xs text-primary-light">
          {entry.syntax.split('\n')[0]}
        </code>
        <div className="mt-2 flex flex-wrap gap-1">
          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-secondary">
            {entry.category}
          </span>
          {entry.versions.map((v) => (
            <span key={v} className="rounded-full border border-border px-2 py-0.5 text-[10px] text-secondary">
              {v}
            </span>
          ))}
        </div>
      </button>
      <div className="mt-3 flex gap-2">
        <Button variant="outline" size="sm" onClick={copy} className="flex-1 gap-1.5 border-border">
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
        {entry.generator && entry.preset && (
          <Button
            size="sm"
            onClick={() => onOpen()}
            className="flex-1 gap-1.5 font-medium"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Edit
          </Button>
        )}
      </div>
    </div>
  );
}
