import React, { useState } from 'react';
import { CATEGORIES, CATEGORY_ORDER } from '../data/categories';
import type { WaterCategory } from '../types';

interface Props {
  activeCategories: Set<WaterCategory>;
}

export const Legend: React.FC<Props> = ({ activeCategories }) => {
  const [collapsed, setCollapsed] = useState(false);
  const visible = CATEGORY_ORDER.filter(c => activeCategories.has(c));

  if (visible.length === 0) return null;

  return (
    <div className="absolute bottom-12 left-3 z-10">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-slate-200 dark:border-slate-700 overflow-hidden">
        <button
          onClick={() => setCollapsed(c => !c)}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <span>Legenda</span>
          <span>{collapsed ? '▲' : '▼'}</span>
        </button>
        {!collapsed && (
          <div className="px-3 pb-2 max-h-48 overflow-y-auto">
            {visible.map(cat => {
              const def = CATEGORIES[cat];
              return (
                <div key={cat} className="flex items-center gap-2 py-0.5">
                  <div
                    className="w-3 h-3 rounded-sm flex-shrink-0"
                    style={{ backgroundColor: def.color }}
                  />
                  <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {def.icon} {def.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
