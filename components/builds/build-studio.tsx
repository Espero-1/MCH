'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Box, Undo2, Redo2, Trash2, Save, Calculator, Copy, Download, Upload,
  Grid3X3, MousePointerClick, Layers, Loader2, FolderOpen, PenLine, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/layout/page-header';
import { BuildViewport, type HoverInfo, type ToolMode } from '@/components/builds/viewport';
import { BlockPalette } from '@/components/builds/block-palette';
import {
  emptyBuild, placeBlock, removeBlock, replaceBlock, buildStats, getBlockDef,
  parseKey, keyOf, toBlueprint, parseBlueprint, type BuildDoc,
} from '@/lib/builds/model';
import { formatStacks, stackSize } from '@/lib/survival/data';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import { cn } from '@/lib/utils';

interface SavedBuild {
  id: string;
  name: string;
  blocks: Record<string, string>;
  updated_at: string;
}

export function BuildStudio() {
  const { toast } = useToast();
  const [doc, setDoc] = useState<BuildDoc>(emptyBuild);
  const [history, setHistory] = useState<BuildDoc[]>([]);
  const [future, setFuture] = useState<BuildDoc[]>([]);
  const [tool, setTool] = useState<ToolMode>('place');
  const [activeBlock, setActiveBlock] = useState('stone_bricks');
  const [showGrid, setShowGrid] = useState(true);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savedBuilds, setSavedBuilds] = useState<SavedBuild[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [importText, setImportText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => buildStats(doc), [doc]);
  const selectedBlock = selectedKey ? doc.blocks[selectedKey] : null;
  const canUndo = history.length > 0;
  const canRedo = future.length > 0;

  const commit = useCallback(
    (updater: (doc: BuildDoc) => BuildDoc) => {
      setDoc((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        setHistory((h) => [...h.slice(-99), prev]);
        setFuture([]);
        return next;
      });
    },
    []
  );

  // Load saved builds list on mount
  const refreshSaved = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('builds')
      .select('id, name, blocks, updated_at')
      .order('updated_at', { ascending: false })
      .limit(50);
    setLoading(false);
    if (error) {
      toast({ title: 'Could not load saved builds', description: error.message, variant: 'destructive' });
      return;
    }
    setSavedBuilds((data ?? []) as SavedBuild[]);
  }, [toast]);

  useEffect(() => {
    void refreshSaved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEdit = useCallback(
    (clickedKey: string, _faceKey: string | null, clickedBlock: string) => {
      if (clickedBlock.startsWith('__ground__')) {
        if (tool !== 'place') {
          toast({ title: 'Nothing to pick there', description: 'Click an existing block, or switch to the Place tool to start building.' });
          return;
        }
        const [, xs, ys, zs] = clickedBlock.split(/__ground__|,/).filter(Boolean);
        const gx = parseInt(xs, 10), gy = parseInt(ys, 10), gz = parseInt(zs, 10);
        commit((d) => placeBlock(d, gx, gy, gz, activeBlock));
        return;
      }

      if (tool === 'pick') {
        setTool('place');
        setActiveBlock(clickedBlock);
        setSelectedKey(clickedKey);
        return;
      }
      if (tool === 'remove') {
        commit((d) => removeBlock(d, ...Object.values(parseKey(clickedKey)) as [number, number, number]));
        return;
      }
      if (tool === 'replace') {
        commit((d) => replaceBlock(d, ...Object.values(parseKey(clickedKey)) as [number, number, number], activeBlock));
        return;
      }
      if (tool === 'place') {
        const { x, y, z } = parseKey(clickedKey);
        setSelectedKey(clickedKey);
        // place on top face by default (y+1); side faces place adjacent horizontally
        commit((d) => placeBlock(d, x, y + 1, z, activeBlock));
      }
    },
    [tool, activeBlock, commit, toast]
  );

  const undo = () => {
    if (!canUndo) return;
    setDoc((current) => {
      const prev = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      setFuture((f) => [...f, current]);
      return prev;
    });
  };

  const redo = () => {
    if (!canRedo) return;
    setDoc((current) => {
      const next = future[future.length - 1];
      setFuture((f) => f.slice(0, -1));
      setHistory((h) => [...h, current]);
      return next;
    });
  };

  const clearAll = () => {
    if (stats.total === 0) return;
    commit(() => emptyBuild(doc.name));
    toast({ title: 'Structure cleared', description: 'Undo is still available.' });
  };

  const newBuild = () => {
    setDoc(emptyBuild('Untitled build'));
    setHistory([]);
    setFuture([]);
    setCurrentId(null);
    setSelectedKey(null);
  };

  const duplicateBuild = () => {
    setDoc({ name: `${doc.name} (copy)`, blocks: { ...doc.blocks } });
    setHistory([]);
    setFuture([]);
    setCurrentId(null);
  };

  const save = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      toast({ title: 'Saving unavailable', description: 'Database is not configured in this environment.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      if (currentId) {
        const { error } = await supabase
          .from('builds')
          .update({ name: doc.name, blocks: doc.blocks, updated_at: new Date().toISOString() })
          .eq('id', currentId);
        if (error) throw error;
        toast({ title: 'Build saved' });
      } else {
        const { data, error } = await supabase
          .from('builds')
          .insert({ name: doc.name, blocks: doc.blocks })
          .select('id')
          .single();
        if (error) throw error;
        setCurrentId((data as { id: string }).id);
        toast({ title: 'Build created' });
      }
      await refreshSaved();
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const loadBuild = (b: SavedBuild) => {
    setDoc({ name: b.name, blocks: b.blocks });
    setHistory([]);
    setFuture([]);
    setCurrentId(b.id);
    setSelectedKey(null);
    toast({ title: `Loaded “${b.name}”` });
  };

  const deleteBuild = async (b: SavedBuild) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from('builds').delete().eq('id', b.id);
    if (error) {
      toast({ title: 'Delete failed', description: error.message, variant: 'destructive' });
      return;
    }
    if (currentId === b.id) setCurrentId(null);
    toast({ title: `Deleted “${b.name}”` });
    await refreshSaved();
  };

  const rename = () => {
    const v = renameValue.trim();
    if (v) setDoc((d) => ({ ...d, name: v }));
    setRenaming(false);
  };

  const exportBlueprint = () => {
    const blob = new Blob([JSON.stringify(toBlueprint(doc), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.mch-blueprint.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBlueprint = (text: string) => {
    const result = parseBlueprint(text);
    if ('error' in result) {
      toast({ title: 'Import failed', description: result.error, variant: 'destructive' });
      return;
    }
    commit(() => result.doc);
    toast({ title: `Imported “${result.doc.name}”` });
  };

  const calculateMaterials = () => {
    if (stats.total === 0) {
      toast({ title: 'Nothing to calculate', description: 'Place some blocks first.' });
      return;
    }
    try {
      sessionStorage.setItem(
        'mch.material-transfer',
        JSON.stringify(stats.byBlock.map((b) => ({ item: b.block, count: b.count })))
      );
      toast({ title: 'Materials transferred', description: 'Opening Survival Studio…' });
      window.location.href = '/tools/survival?tab=materials&from=build-studio';
    } catch {
      toast({ title: 'Transfer failed', variant: 'destructive' });
    }
  };

  // Consume Survival Studio's "send back" navigation (if any)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('from') === 'build-studio') {
      // nothing to consume here; Survival Studio reads the transfer
    }
  }, []);

  const toolButtons: { mode: ToolMode; icon: typeof Box; label: string }[] = [
    { mode: 'place', icon: Box, label: 'Place' },
    { mode: 'remove', icon: Trash2, label: 'Remove' },
    { mode: 'replace', icon: Layers, label: 'Replace' },
    { mode: 'pick', icon: MousePointerClick, label: 'Pick' },
  ];

  return (
    <div>
      <PageHeader title="Build Studio" subtitle="Design voxel structures block by block, then send the material list to Survival Studio." >
        <Button variant="outline" className="border-border gap-1.5" onClick={newBuild}>
          <FolderOpen className="h-4 w-4" /> New
        </Button>
        <Button variant="outline" className="border-border gap-1.5" onClick={duplicateBuild}>
          <Copy className="h-4 w-4" /> Duplicate
        </Button>
        <Button variant="outline" className="border-border gap-1.5" onClick={exportBlueprint} disabled={stats.total === 0}>
          <Download className="h-4 w-4" /> Export
        </Button>
        <Button variant="outline" className="border-border gap-1.5" onClick={() => fileInputRef.current?.click()}>
          <Upload className="h-4 w-4" /> Import
        </Button>
        <Button onClick={save} disabled={saving || stats.total === 0} className="gap-1.5">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {currentId ? 'Save' : 'Create'}
        </Button>
        <Button variant="secondary" onClick={calculateMaterials} className="gap-1.5 font-semibold">
          <Calculator className="h-4 w-4" /> Calculate Materials
        </Button>
      </PageHeader>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.mch-blueprint,application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => importBlueprint(String(reader.result ?? ''));
          reader.readAsText(f);
          e.target.value = '';
        }}
      />

      <div className="mx-auto max-w-[1600px] px-4 pb-8 md:px-8">
        <div className="grid gap-4 lg:grid-cols-[260px_1fr_280px]">
          {/* Left: palette */}
          <aside className="order-2 h-[520px] rounded-xl border border-border bg-card p-3 lg:order-1 lg:h-[640px]">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-secondary">
              Block palette
            </p>
            <BlockPalette activeBlock={activeBlock} onSelect={setActiveBlock} />
          </aside>

          {/* Center: viewport + toolbar */}
          <main className="order-1 flex flex-col gap-3 lg:order-2">
            <div className="relative h-[420px] overflow-hidden rounded-xl border border-border lg:h-[560px]">
              <BuildViewport
                doc={doc}
                tool={tool}
                activeBlock={activeBlock}
                showGrid={showGrid}
                selectedKey={selectedKey}
                onHover={setHover}
                onEdit={handleEdit}
              />
              <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-border bg-black/70 px-2.5 py-1 font-mono text-[11px] text-white">
                {hover ? `x ${hover.x}  y ${hover.y}  z ${hover.z}` : 'hover a block…'}
              </div>
              {stats.total === 0 && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="rounded-xl border border-border bg-black/70 px-6 py-4 text-center">
                    <p className="font-medium text-white">Empty build</p>
                    <p className="mt-1 text-sm text-secondary">
                      Pick a block and click the ground to place your first block.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-2.5">
              {toolButtons.map(({ mode, icon: Icon, label }) => (
                <Button
                  key={mode}
                  size="sm"
                  variant={tool === mode ? 'default' : 'outline'}
                  onClick={() => setTool(mode)}
                  className={cn('gap-1.5', tool !== mode && 'border-border')}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </Button>
              ))}
              <div className="mx-1 h-6 w-px bg-border" />
              <Button size="sm" variant="outline" className="border-border gap-1.5" onClick={undo} disabled={!canUndo}>
                <Undo2 className="h-3.5 w-3.5" /> Undo
              </Button>
              <Button size="sm" variant="outline" className="border-border gap-1.5" onClick={redo} disabled={!canRedo}>
                <Redo2 className="h-3.5 w-3.5" /> Redo
              </Button>
              <Button size="sm" variant="outline" className="border-border gap-1.5" onClick={clearAll} disabled={stats.total === 0}>
                <Trash2 className="h-3.5 w-3.5" /> Clear
              </Button>
              <Button
                size="sm"
                variant={showGrid ? 'default' : 'outline'}
                onClick={() => setShowGrid((g) => !g)}
                className={cn('gap-1.5', !showGrid && 'border-border')}
              >
                <Grid3X3 className="h-3.5 w-3.5" /> Grid
              </Button>
              <div className="ml-auto flex items-center gap-2 text-xs text-secondary">
                {renaming ? (
                  <>
                    <Input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && rename()}
                      className="h-7 w-40"
                      autoFocus
                    />
                    <Button size="icon" variant="ghost" onClick={rename} aria-label="Confirm rename">
                      <Save className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => setRenaming(false)} aria-label="Cancel">
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="max-w-[180px] truncate font-medium text-foreground">{doc.name}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        setRenameValue(doc.name);
                        setRenaming(true);
                      }}
                      aria-label="Rename build"
                    >
                      <PenLine className="h-3.5 w-3.5" />
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Saved builds */}
            <div className="rounded-xl border border-border bg-card p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-secondary">
                Saved builds {loading && <Loader2 className="ml-1 inline h-3 w-3 animate-spin" />}
              </p>
              {savedBuilds.length === 0 ? (
                <p className="py-3 text-sm text-secondary">
                  No saved builds yet. Create one with the Create button above.
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {savedBuilds.map((b) => (
                    <li
                      key={b.id}
                      className={cn(
                        'flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm',
                        currentId === b.id ? 'border-primary/50 bg-primary/10' : 'border-border'
                      )}
                    >
                      <button onClick={() => loadBuild(b)} className="max-w-[160px] truncate hover:text-primary-light">
                        {b.name}
                      </button>
                      <button
                        onClick={() => deleteBuild(b)}
                        className="text-secondary hover:text-destructive"
                        aria-label={`Delete ${b.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Blueprint import paste (for users without a file) */}
            <div className="rounded-xl border border-border bg-card p-3">
              <Label className="text-xs font-semibold uppercase tracking-wider text-secondary">
                Import blueprint JSON
              </Label>
              <div className="mt-2 flex gap-2">
                <Input
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='{"format":"mch-blueprint",…}'
                  className="font-mono text-xs"
                />
                <Button size="sm" variant="outline" className="border-border" onClick={() => { importBlueprint(importText); setImportText(''); }} disabled={!importText.trim()}>
                  Load
                </Button>
              </div>
            </div>
          </main>

          {/* Right: blueprint info */}
          <aside className="order-3 space-y-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Blueprint</p>
              <p className="mt-2 truncate text-lg font-bold">{doc.name}</p>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-secondary">Blocks</dt><dd className="font-mono text-primary-light">{stats.total}</dd></div>
                <div className="flex justify-between">
                  <dt className="text-secondary">Dimensions</dt>
                  <dd className="font-mono text-primary-light">
                    {stats.dimensions ? `${stats.dimensions.width}×${stats.dimensions.height}×${stats.dimensions.length}` : '—'}
                  </dd>
                </div>
                <div className="flex justify-between"><dt className="text-secondary">Block types</dt><dd className="font-mono text-primary-light">{stats.byBlock.length}</dd></div>
              </dl>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Selected block</p>
              {selectedKey && selectedBlock ? (
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="h-8 w-8 rounded-md border border-white/10" style={{ backgroundColor: getBlockDef(selectedBlock).color }} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{getBlockDef(selectedBlock).label}</p>
                    <p className="font-mono text-xs text-secondary">{selectedKey}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm text-secondary">Click a block in the viewport to select it.</p>
              )}
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Material list</p>
              {stats.byBlock.length === 0 ? (
                <p className="mt-2 text-sm text-secondary">Nothing built yet.</p>
              ) : (
                <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto text-sm">
                  {stats.byBlock.map(({ block, count }) => (
                    <li key={block} className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="h-3.5 w-3.5 shrink-0 rounded-sm border border-white/10" style={{ backgroundColor: getBlockDef(block).color }} />
                        <span className="truncate">{getBlockDef(block).label}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-primary-light" title={formatStacks(count, stackSize(block))}>
                        {count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
