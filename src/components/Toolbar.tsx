import { Download, FileJson, Moon, Sun, Upload } from 'lucide-react';
import React, { useRef } from 'react';
import type { DiagramData } from '../types';
import { exportToJSON, exportToPNG, importFromJSON } from '../utils/export';

interface Props {
  diagramName: string;
  darkMode: boolean;
  onDarkModeToggle: () => void;
  onImport: (data: DiagramData) => void;
  onOpenScenarios: () => void;
  currentData: DiagramData;
}

export const Toolbar: React.FC<Props> = ({
  diagramName,
  darkMode,
  onDarkModeToggle,
  onImport,
  onOpenScenarios,
  currentData,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await importFromJSON(file);
      onImport(data);
    } catch (err) {
      alert((err as Error).message);
    }
    e.target.value = '';
  };

  return (
    <header className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm">
      {/* Logo + title */}
      <div className="flex items-center gap-2 mr-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-water-500 to-water-700 flex items-center justify-center text-white font-bold text-sm">
          W
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">
            WaterStromen
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 leading-tight">
            Sankey Visualisatie
          </div>
        </div>
      </div>

      {/* Current diagram name */}
      <div className="hidden md:block text-sm font-medium text-water-700 dark:text-water-300 bg-water-50 dark:bg-water-900/30 px-3 py-1 rounded-full">
        {diagramName}
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <button
        onClick={onOpenScenarios}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg bg-water-600 hover:bg-water-700 text-white transition-colors"
      >
        <span>📊</span>
        <span className="hidden sm:inline">Scenario's</span>
      </button>

      <button
        onClick={() => exportToPNG('sankey-container', diagramName)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
        title="Exporteer als PNG"
      >
        <Download size={15} />
        <span className="hidden sm:inline">PNG</span>
      </button>

      <button
        onClick={() => exportToJSON(currentData, diagramName)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
        title="Exporteer als JSON"
      >
        <FileJson size={15} />
        <span className="hidden sm:inline">JSON</span>
      </button>

      <button
        onClick={() => fileRef.current?.click()}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
        title="Importeer JSON"
      >
        <Upload size={15} />
        <span className="hidden sm:inline">Import</span>
      </button>
      <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />

      <button
        onClick={onDarkModeToggle}
        className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors flex items-center justify-center"
        title={darkMode ? 'Licht thema' : 'Donker thema'}
      >
        {darkMode ? <Sun size={15} /> : <Moon size={15} />}
      </button>
    </header>
  );
};
