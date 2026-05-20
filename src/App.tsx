import React, { useMemo, useState } from 'react';
import { KPIBar } from './components/KPIBar';
import { Legend } from './components/Legend';
import { SankeyDiagram } from './components/SankeyDiagram';
import { ScenarioModal } from './components/ScenarioModal';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';
import { SCENARIOS } from './data/scenarios';
import type { DiagramData, WaterCategory } from './types';
import { computeKPIs } from './utils/kpi';

const DEFAULT_DATA: DiagramData = SCENARIOS[0].data;

export default function App() {
  const [data, setData] = useState<DiagramData>(DEFAULT_DATA);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [showScenarios, setShowScenarios] = useState(false);

  const kpis = useMemo(() => computeKPIs(data.nodes, data.links), [data.nodes, data.links]);

  const activeCategories = useMemo(
    () => new Set(data.nodes.map(n => n.category)) as Set<WaterCategory>,
    [data.nodes]
  );

  const handleNodeSelect = (id: string | null) => {
    setSelectedNodeId(id);
    if (id) setSelectedLinkId(null);
  };

  const handleLinkSelect = (id: string | null) => {
    setSelectedLinkId(id);
    if (id) setSelectedNodeId(null);
  };

  const handleDataChange = (newData: DiagramData) => {
    setData(newData);
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-900 font-sans">
        <Toolbar
          diagramName={data.meta.name}
          darkMode={darkMode}
          onDarkModeToggle={() => setDarkMode(d => !d)}
          onImport={handleDataChange}
          onOpenScenarios={() => setShowScenarios(true)}
          currentData={data}
        />

        <div className="flex flex-1 min-h-0">
          <Sidebar
            data={data}
            selectedNodeId={selectedNodeId}
            selectedLinkId={selectedLinkId}
            onDataChange={handleDataChange}
            onNodeSelect={handleNodeSelect}
            onLinkSelect={handleLinkSelect}
            darkMode={darkMode}
          />

          <main id="sankey-container" className="flex-1 relative min-w-0 min-h-0">
            <SankeyDiagram
              nodes={data.nodes}
              links={data.links}
              selectedNodeId={selectedNodeId}
              selectedLinkId={selectedLinkId}
              onNodeSelect={handleNodeSelect}
              onLinkSelect={handleLinkSelect}
              darkMode={darkMode}
              unit={data.meta.unit}
            />
            <Legend activeCategories={activeCategories} />
          </main>
        </div>

        <KPIBar kpis={kpis} unit={data.meta.unit} />

        {showScenarios && (
          <ScenarioModal
            onSelect={newData => {
              handleDataChange(newData);
              setSelectedNodeId(null);
              setSelectedLinkId(null);
            }}
            onClose={() => setShowScenarios(false)}
          />
        )}
      </div>
    </div>
  );
}
