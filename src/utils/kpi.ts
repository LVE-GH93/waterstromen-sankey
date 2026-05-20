import type { AppLink, AppNode, KPIData } from '../types';

export function computeKPIs(nodes: AppNode[], links: AppLink[]): KPIData {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  const nodeInflow = new Map<string, number>();
  const nodeOutflow = new Map<string, number>();

  for (const link of links) {
    nodeOutflow.set(link.source, (nodeOutflow.get(link.source) ?? 0) + link.value);
    nodeInflow.set(link.target, (nodeInflow.get(link.target) ?? 0) + link.value);
  }

  // Source nodes: have outflow but no inflow
  const sourceNodes = nodes.filter(n => !nodeInflow.has(n.id) && nodeOutflow.has(n.id));
  // Sink nodes: have inflow but no outflow
  const sinkNodes = nodes.filter(n => nodeInflow.has(n.id) && !nodeOutflow.has(n.id));

  const totalInflow = sourceNodes.reduce((sum, n) => sum + (nodeOutflow.get(n.id) ?? 0), 0);
  const totalOutflow = sinkNodes.reduce((sum, n) => sum + (nodeInflow.get(n.id) ?? 0), 0);

  const reuseNodes = nodes.filter(n => n.category === 'hergebruik');
  const lossNodes = nodes.filter(n => n.category === 'verlies');

  const reuseVolume = reuseNodes.reduce((sum, n) => {
    const inflow = nodeInflow.get(n.id) ?? 0;
    const outflow = nodeOutflow.get(n.id) ?? 0;
    return sum + Math.max(inflow - outflow, 0);
  }, 0);

  const lossVolume = lossNodes.reduce((sum, n) => {
    return sum + (nodeInflow.get(n.id) ?? 0);
  }, 0);

  const treatmentNodes = nodes.filter(n => n.category === 'zuivering');
  const treatmentVolume = treatmentNodes.reduce((sum, n) => sum + (nodeInflow.get(n.id) ?? 0), 0);

  const reusePercentage = totalInflow > 0 ? Math.round((reuseVolume / totalInflow) * 100) : 0;
  const lossPercentage = totalInflow > 0 ? Math.round((lossVolume / totalInflow) * 100) : 0;

  // Circulariteitsscore: hoe meer hergebruik tov totaal, hoe hoger
  const circularityScore = Math.min(100, Math.round((reuseVolume / Math.max(totalInflow, 1)) * 150));

  // Effluentbenutting: hoeveel van RWZI-uitstroom wordt hergebruikt
  const rwziNodes = nodes.filter(n => n.name.toLowerCase().includes('rwzi') || n.category === 'zuivering');
  const rwziOutflow = rwziNodes.reduce((sum, n) => sum + (nodeOutflow.get(n.id) ?? 0), 0);
  const rwziToReuse = links
    .filter(l => {
      const sourceNode = nodeMap.get(l.source);
      const targetNode = nodeMap.get(l.target);
      return sourceNode?.category === 'zuivering' && targetNode?.category === 'hergebruik';
    })
    .reduce((sum, l) => sum + l.value, 0);
  const effluentUtilization = rwziOutflow > 0 ? Math.round((rwziToReuse / rwziOutflow) * 100) : 0;

  const warnings: string[] = [];

  // Balance check per node
  for (const node of nodes) {
    const inflow = nodeInflow.get(node.id) ?? 0;
    const outflow = nodeOutflow.get(node.id) ?? 0;
    const isSource = !nodeInflow.has(node.id);
    const isSink = !nodeOutflow.has(node.id);

    if (!isSource && !isSink) {
      const imbalance = Math.abs(inflow - outflow);
      const threshold = inflow * 0.15;
      if (imbalance > 1 && imbalance > threshold) {
        warnings.push(`Onbalans bij "${node.name}": invoer ${inflow.toFixed(1)} ≠ uitvoer ${outflow.toFixed(1)} Mm³/jr`);
      }
    }
  }

  if (links.length === 0) {
    warnings.push('Geen waterstromen gedefinieerd');
  }

  return {
    totalInflow,
    totalOutflow,
    reuseVolume,
    lossVolume,
    treatmentVolume,
    reusePercentage,
    lossPercentage,
    circularityScore,
    effluentUtilization,
    warnings,
  };
}
