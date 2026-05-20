import React from 'react';
import type { KPIData } from '../types';

interface Props {
  kpis: KPIData;
  unit: string;
}

function KPICard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-center px-3 py-2 min-w-[90px]">
      <div className={`text-lg font-bold ${color}`}>{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400 text-center leading-tight mt-0.5">{label}</div>
    </div>
  );
}

function ProgressBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${Math.min(100, value)}%` }}
      />
    </div>
  );
}

export const KPIBar: React.FC<Props> = ({ kpis, unit }) => {
  const unitShort = unit.split('/')[0];

  return (
    <div className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
      {kpis.warnings.length > 0 && (
        <div className="px-4 py-1.5 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-700 flex items-center gap-2">
          <span className="text-amber-500">⚠️</span>
          <span className="text-xs text-amber-700 dark:text-amber-300 truncate">
            {kpis.warnings[0]}
            {kpis.warnings.length > 1 && ` (+${kpis.warnings.length - 1} meer)`}
          </span>
        </div>
      )}
      <div className="flex items-stretch divide-x divide-slate-100 dark:divide-slate-700 overflow-x-auto">
        <KPICard
          label={`Totaalinvoer (${unitShort})`}
          value={kpis.totalInflow.toFixed(1)}
          color="text-water-600 dark:text-water-400"
        />
        <KPICard
          label={`Totaaluitvoer (${unitShort})`}
          value={kpis.totalOutflow.toFixed(1)}
          color="text-slate-700 dark:text-slate-300"
        />
        <div className="flex flex-col px-3 py-2 min-w-[120px]">
          <div className="flex justify-between mb-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">Hergebruik</span>
            <span className="text-xs font-bold text-teal-600 dark:text-teal-400">{kpis.reusePercentage}%</span>
          </div>
          <ProgressBar value={kpis.reusePercentage} color="bg-teal-500" />
        </div>
        <div className="flex flex-col px-3 py-2 min-w-[120px]">
          <div className="flex justify-between mb-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">Verlies</span>
            <span className="text-xs font-bold text-orange-500">{kpis.lossPercentage}%</span>
          </div>
          <ProgressBar value={kpis.lossPercentage} color="bg-orange-400" />
        </div>
        <div className="flex flex-col px-3 py-2 min-w-[130px]">
          <div className="flex justify-between mb-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">Circulariteit</span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{kpis.circularityScore}%</span>
          </div>
          <ProgressBar value={kpis.circularityScore} color="bg-emerald-500" />
        </div>
        <div className="flex flex-col px-3 py-2 min-w-[130px]">
          <div className="flex justify-between mb-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">Effluent benut</span>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{kpis.effluentUtilization}%</span>
          </div>
          <ProgressBar value={kpis.effluentUtilization} color="bg-blue-500" />
        </div>
        <KPICard
          label={`Zuivering (${unitShort})`}
          value={kpis.treatmentVolume.toFixed(1)}
          color="text-green-600 dark:text-green-400"
        />
      </div>
    </div>
  );
};
