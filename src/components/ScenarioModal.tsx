import { X } from 'lucide-react';
import React from 'react';
import { SCENARIOS } from '../data/scenarios';
import type { DiagramData } from '../types';

interface Props {
  onSelect: (data: DiagramData) => void;
  onClose: () => void;
}

export const ScenarioModal: React.FC<Props> = ({ onSelect, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <div>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              Kies een scenario
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Laad een voorbeeldmodel als startpunt
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SCENARIOS.map(scenario => (
            <button
              key={scenario.id}
              onClick={() => { onSelect(scenario.data); onClose(); }}
              className="text-left p-4 rounded-xl border-2 border-slate-200 dark:border-slate-600 hover:border-water-400 dark:hover:border-water-500 hover:bg-water-50 dark:hover:bg-water-900/20 transition-all group"
            >
              <div className="text-2xl mb-2">{scenario.icon}</div>
              <div className="font-semibold text-slate-800 dark:text-slate-100 group-hover:text-water-700 dark:group-hover:text-water-300 transition-colors">
                {scenario.name}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {scenario.description}
              </div>
              <div className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                {scenario.data.nodes.length} nodes · {scenario.data.links.length} stromen
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
