import { sankey, sankeyLinkHorizontal, sankeyJustify } from 'd3-sankey';
import type { AppNode, AppLink, LayoutNode, LayoutLink } from '../types';

interface SankeyInputNode {
  id: string;
  name: string;
  category: string;
  color: string;
  description?: string;
}

interface SankeyInputLink {
  id: string;
  source: string;
  target: string;
  value: number;
  label?: string;
  color?: string;
}

interface ComputedNode extends SankeyInputNode {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  value: number;
  index: number;
}

interface ComputedLink {
  id: string;
  source: ComputedNode;
  target: ComputedNode;
  value: number;
  label?: string;
  color?: string;
  y0: number;
  y1: number;
  width: number;
}

export interface SankeyLayout {
  layoutNodes: LayoutNode[];
  layoutLinks: LayoutLink[];
}

export function computeSankeyLayout(
  nodes: AppNode[],
  links: AppLink[],
  width: number,
  height: number,
  padding = { top: 20, right: 40, bottom: 20, left: 40 },
  customY: Record<string, number> = {}
): SankeyLayout {
  if (nodes.length === 0) {
    return { layoutNodes: [], layoutLinks: [] };
  }

  const nodeIds = new Set(nodes.map(n => n.id));
  const validLinks = links.filter(
    l => nodeIds.has(l.source) && nodeIds.has(l.target) && l.value > 0
  );

  const inputNodes: SankeyInputNode[] = nodes.map(n => ({ ...n }));
  const inputLinks: SankeyInputLink[] = validLinks.map(l => ({ ...l }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sankeyGenerator = sankey<any, any>()
    .nodeId((d: SankeyInputNode) => d.id)
    .nodeAlign(sankeyJustify)
    .nodeWidth(20)
    .nodePadding(12)
    .extent([
      [padding.left, padding.top],
      [width - padding.right, height - padding.bottom],
    ]);

  let graph: { nodes: ComputedNode[]; links: ComputedLink[] };
  try {
    graph = sankeyGenerator({ nodes: inputNodes, links: inputLinks }) as {
      nodes: ComputedNode[];
      links: ComputedLink[];
    };
  } catch {
    return { layoutNodes: [], layoutLinks: [] };
  }

  // Apply custom Y positions
  for (const node of graph.nodes) {
    if (customY[node.id] !== undefined) {
      const nodeHeight = node.y1 - node.y0;
      node.y0 = customY[node.id];
      node.y1 = customY[node.id] + nodeHeight;
    }
  }

  const linkPath = sankeyLinkHorizontal();

  const layoutNodes: LayoutNode[] = graph.nodes.map(n => ({
    id: n.id,
    name: n.name,
    category: n.category as AppNode['category'],
    color: n.color,
    description: n.description,
    x0: n.x0,
    y0: n.y0,
    x1: n.x1,
    y1: n.y1,
    value: n.value,
  }));

  const layoutLinks: LayoutLink[] = graph.links.map(l => ({
    id: l.id,
    source: layoutNodes.find(n => n.id === l.source.id)!,
    target: layoutNodes.find(n => n.id === l.target.id)!,
    value: l.value,
    label: l.label,
    color: l.color,
    y0: l.y0,
    y1: l.y1,
    width: l.width,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    path: linkPath(l as any) ?? '',
  }));

  return { layoutNodes, layoutLinks };
}
