import { Plus, Trash2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CATEGORIES, CATEGORY_ORDER } from '../data/categories';
import type { AppLink, AppNode, DiagramData, WaterCategory } from '../types';
import { generateId } from '../utils/export';

interface Props {
  data: DiagramData;
  selectedNodeId: string | null;
  selectedLinkId: string | null;
  onDataChange: (data: DiagramData) => void;
  onNodeSelect: (id: string | null) => void;
  onLinkSelect: (id: string | null) => void;
  darkMode: boolean;
}

type Tab = 'nodes' | 'links' | 'settings';

export const Sidebar: React.FC<Props> = ({
  data,
  selectedNodeId,
  selectedLinkId,
  onDataChange,
  onNodeSelect,
  onLinkSelect,
  darkMode,
}) => {
  const [tab, setTab] = useState<Tab>('nodes');
  const [showAddNode, setShowAddNode] = useState(false);
  const [showAddLink, setShowAddLink] = useState(false);

  // New node form
  const [newNodeName, setNewNodeName] = useState('');
  const [newNodeCategory, setNewNodeCategory] = useState<WaterCategory>('overig');

  // New link form
  const [newLinkSource, setNewLinkSource] = useState('');
  const [newLinkTarget, setNewLinkTarget] = useState('');
  const [newLinkValue, setNewLinkValue] = useState('10');
  const [newLinkLabel, setNewLinkLabel] = useState('');

  const selectedNode = data.nodes.find(n => n.id === selectedNodeId) ?? null;
  const selectedLink = data.links.find(l => l.id === selectedLinkId) ?? null;

  // Auto-switch tab when selection changes
  useEffect(() => {
    if (selectedNodeId) setTab('nodes');
    if (selectedLinkId) setTab('links');
  }, [selectedNodeId, selectedLinkId]);

  const updateNode = (id: string, patch: Partial<AppNode>) => {
    onDataChange({
      ...data,
      nodes: data.nodes.map(n => (n.id === id ? { ...n, ...patch } : n)),
    });
  };

  const deleteNode = (id: string) => {
    onDataChange({
      ...data,
      nodes: data.nodes.filter(n => n.id !== id),
      links: data.links.filter(l => l.source !== id && l.target !== id),
    });
    onNodeSelect(null);
  };

  const addNode = () => {
    if (!newNodeName.trim()) return;
    const cat = CATEGORIES[newNodeCategory];
    const node: AppNode = {
      id: generateId(),
      name: newNodeName.trim(),
      category: newNodeCategory,
      color: cat.color,
    };
    onDataChange({ ...data, nodes: [...data.nodes, node] });
    setNewNodeName('');
    setShowAddNode(false);
    onNodeSelect(node.id);
  };

  const updateLink = (id: string, patch: Partial<AppLink>) => {
    onDataChange({
      ...data,
      links: data.links.map(l => (l.id === id ? { ...l, ...patch } : l)),
    });
  };

  const deleteLink = (id: string) => {
    onDataChange({ ...data, links: data.links.filter(l => l.id !== id) });
    onLinkSelect(null);
  };

  const addLink = () => {
    const val = parseFloat(newLinkValue);
    if (!newLinkSource || !newLinkTarget || isNaN(val) || val <= 0) return;
    if (newLinkSource === newLinkTarget) { alert('Bron en doel mogen niet hetzelfde zijn.'); return; }
    const link: AppLink = {
      id: generateId(),
      source: newLinkSource,
      target: newLinkTarget,
      value: val,
      label: newLinkLabel || `${val} ${data.meta.unit}`,
    };
    onDataChange({ ...data, links: [...data.links, link] });
    setNewLinkValue('10');
    setNewLinkLabel('');
    setShowAddLink(false);
    onLinkSelect(link.id);
  };

  const tabBtn = (t: Tab, label: string) => (
    <button
      onClick={() => setTab(t)}
      className={`flex-1 py-2 text-xs font-medium transition-colors ${
        tab === t
          ? 'text-water-600 dark:text-water-400 border-b-2 border-water-500'
          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
      }`}
    >
      {label}
    </button>
  );

  return (
    <aside className="w-64 flex-shrink-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-700">
        {tabBtn('nodes', `Nodes (${data.nodes.length})`)}
        {tabBtn('links', `Stromen (${data.links.length})`)}
        {tabBtn('settings', 'Instellingen')}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* ─── NODES TAB ─── */}
        {tab === 'nodes' && (
          <div className="p-3 flex flex-col gap-2">
            {/* Selected node editor */}
            {selectedNode && (
              <div className="rounded-xl border-2 border-water-300 dark:border-water-600 bg-water-50 dark:bg-water-900/20 p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-water-700 dark:text-water-300">Geselecteerde node</span>
                  <button onClick={() => onNodeSelect(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                    <X size={14} />
                  </button>
                </div>

                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Naam</label>
                  <input
                    value={selectedNode.name}
                    onChange={e => updateNode(selectedNode.id, { name: e.target.value })}
                    className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Categorie</label>
                  <select
                    value={selectedNode.category}
                    onChange={e => {
                      const cat = e.target.value as WaterCategory;
                      updateNode(selectedNode.id, { category: cat, color: CATEGORIES[cat].color });
                    }}
                    className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                  >
                    {CATEGORY_ORDER.map(cat => (
                      <option key={cat} value={cat}>
                        {CATEGORIES[cat].icon} {CATEGORIES[cat].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Kleur</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={selectedNode.color}
                      onChange={e => updateNode(selectedNode.id, { color: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                    />
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{selectedNode.color}</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Omschrijving</label>
                  <textarea
                    value={selectedNode.description ?? ''}
                    onChange={e => updateNode(selectedNode.id, { description: e.target.value })}
                    rows={2}
                    className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400 resize-none"
                    placeholder="Optionele omschrijving..."
                  />
                </div>

                <button
                  onClick={() => deleteNode(selectedNode.id)}
                  className="flex items-center gap-1.5 px-2 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <Trash2 size={13} />
                  Verwijder node
                </button>
              </div>
            )}

            {/* Node list */}
            <div className="flex flex-col gap-1">
              {data.nodes.map(node => (
                <button
                  key={node.id}
                  onClick={() => onNodeSelect(node.id === selectedNodeId ? null : node.id)}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-colors text-sm ${
                    node.id === selectedNodeId
                      ? 'bg-water-100 dark:bg-water-900/40 text-water-800 dark:text-water-200'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: node.color }} />
                  <span className="truncate">{node.name}</span>
                  <span className="ml-auto text-xs">{CATEGORIES[node.category]?.icon}</span>
                </button>
              ))}
            </div>

            {/* Add node */}
            {showAddNode ? (
              <div className="rounded-lg border border-slate-200 dark:border-slate-600 p-3 flex flex-col gap-2 bg-slate-50 dark:bg-slate-700/50">
                <input
                  autoFocus
                  value={newNodeName}
                  onChange={e => setNewNodeName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addNode()}
                  placeholder="Node naam..."
                  className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                />
                <select
                  value={newNodeCategory}
                  onChange={e => setNewNodeCategory(e.target.value as WaterCategory)}
                  className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                >
                  {CATEGORY_ORDER.map(cat => (
                    <option key={cat} value={cat}>
                      {CATEGORIES[cat].icon} {CATEGORIES[cat].label}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button onClick={addNode} className="flex-1 py-1.5 text-xs bg-water-600 hover:bg-water-700 text-white rounded-lg transition-colors">
                    Toevoegen
                  </button>
                  <button onClick={() => setShowAddNode(false)} className="flex-1 py-1.5 text-xs border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors">
                    Annuleer
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddNode(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-water-600 dark:text-water-400 hover:bg-water-50 dark:hover:bg-water-900/20 rounded-lg transition-colors border border-dashed border-water-300 dark:border-water-600"
              >
                <Plus size={14} />
                Node toevoegen
              </button>
            )}
          </div>
        )}

        {/* ─── LINKS TAB ─── */}
        {tab === 'links' && (
          <div className="p-3 flex flex-col gap-2">
            {selectedLink && (
              <div className="rounded-xl border-2 border-water-300 dark:border-water-600 bg-water-50 dark:bg-water-900/20 p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-water-700 dark:text-water-300">Geselecteerde stroom</span>
                  <button onClick={() => onLinkSelect(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                    <X size={14} />
                  </button>
                </div>

                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Van (bron)</label>
                  <select
                    value={selectedLink.source}
                    onChange={e => updateLink(selectedLink.id, { source: e.target.value })}
                    className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                  >
                    {data.nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Naar (doel)</label>
                  <select
                    value={selectedLink.target}
                    onChange={e => updateLink(selectedLink.id, { target: e.target.value })}
                    className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                  >
                    {data.nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
                    Volume ({data.meta.unit})
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    value={selectedLink.value}
                    onChange={e => updateLink(selectedLink.id, { value: parseFloat(e.target.value) || 0 })}
                    className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Label</label>
                  <input
                    value={selectedLink.label ?? ''}
                    onChange={e => updateLink(selectedLink.id, { label: e.target.value })}
                    placeholder="Optioneel label..."
                    className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                  />
                </div>

                <button
                  onClick={() => deleteLink(selectedLink.id)}
                  className="flex items-center gap-1.5 px-2 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <Trash2 size={13} />
                  Verwijder stroom
                </button>
              </div>
            )}

            {/* Link list */}
            <div className="flex flex-col gap-1">
              {data.links.map(link => {
                const src = data.nodes.find(n => n.id === link.source);
                const tgt = data.nodes.find(n => n.id === link.target);
                return (
                  <button
                    key={link.id}
                    onClick={() => onLinkSelect(link.id === selectedLinkId ? null : link.id)}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-colors text-xs ${
                      link.id === selectedLinkId
                        ? 'bg-water-100 dark:bg-water-900/40 text-water-800 dark:text-water-200'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="w-2 h-2 rounded-full flex-shrink-0 bg-slate-400" />
                    <span className="truncate flex-1">
                      {src?.name ?? '?'} → {tgt?.name ?? '?'}
                    </span>
                    <span className="flex-shrink-0 font-medium">{link.value}</span>
                  </button>
                );
              })}
            </div>

            {/* Add link */}
            {showAddLink ? (
              <div className="rounded-lg border border-slate-200 dark:border-slate-600 p-3 flex flex-col gap-2 bg-slate-50 dark:bg-slate-700/50">
                <select
                  value={newLinkSource}
                  onChange={e => setNewLinkSource(e.target.value)}
                  className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                >
                  <option value="">— Kies bron —</option>
                  {data.nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
                </select>
                <select
                  value={newLinkTarget}
                  onChange={e => setNewLinkTarget(e.target.value)}
                  className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                >
                  <option value="">— Kies doel —</option>
                  {data.nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
                </select>
                <input
                  type="number"
                  min="0.1"
                  step="0.5"
                  value={newLinkValue}
                  onChange={e => setNewLinkValue(e.target.value)}
                  placeholder={`Volume (${data.meta.unit})`}
                  className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                />
                <input
                  value={newLinkLabel}
                  onChange={e => setNewLinkLabel(e.target.value)}
                  placeholder="Label (optioneel)"
                  className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
                />
                <div className="flex gap-2">
                  <button onClick={addLink} className="flex-1 py-1.5 text-xs bg-water-600 hover:bg-water-700 text-white rounded-lg transition-colors">
                    Toevoegen
                  </button>
                  <button onClick={() => setShowAddLink(false)} className="flex-1 py-1.5 text-xs border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors">
                    Annuleer
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddLink(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-water-600 dark:text-water-400 hover:bg-water-50 dark:hover:bg-water-900/20 rounded-lg transition-colors border border-dashed border-water-300 dark:border-water-600"
              >
                <Plus size={14} />
                Stroom toevoegen
              </button>
            )}
          </div>
        )}

        {/* ─── SETTINGS TAB ─── */}
        {tab === 'settings' && (
          <div className="p-3 flex flex-col gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Diagram naam</label>
              <input
                value={data.meta.name}
                onChange={e => onDataChange({ ...data, meta: { ...data.meta, name: e.target.value } })}
                className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Beschrijving</label>
              <textarea
                value={data.meta.description}
                onChange={e => onDataChange({ ...data, meta: { ...data.meta, description: e.target.value } })}
                rows={3}
                className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400 resize-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Eenheid</label>
              <input
                value={data.meta.unit}
                onChange={e => onDataChange({ ...data, meta: { ...data.meta, unit: e.target.value } })}
                placeholder="bv. Mm³/jaar"
                className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-water-400"
              />
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Gebruik de export-knop in de toolbar om dit diagram op te slaan als JSON of PNG.
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
