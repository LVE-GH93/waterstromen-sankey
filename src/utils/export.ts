import type { DiagramData } from '../types';

export function exportToJSON(data: DiagramData, filename = 'waterstromen'): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportToPNG(elementId: string, filename = 'waterstromen'): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const { default: html2canvas } = await import('html2canvas');
    const canvas = await html2canvas(element, {
      backgroundColor: null,
      scale: 2,
      useCORS: true,
      allowTaint: true,
    });
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.png`;
    a.click();
  } catch (err) {
    console.error('PNG export failed:', err);
    // Fallback: try SVG export
    const svg = element.querySelector('svg');
    if (svg) {
      exportSVG(svg, filename);
    }
  }
}

function exportSVG(svg: SVGSVGElement, filename: string): void {
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svg);
  const blob = new Blob([svgStr], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importFromJSON(file: File): Promise<DiagramData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as DiagramData;
        if (!data.nodes || !data.links) {
          reject(new Error('Ongeldig JSON-formaat: nodes en links vereist'));
          return;
        }
        resolve(data);
      } catch {
        reject(new Error('Kon JSON-bestand niet lezen'));
      }
    };
    reader.onerror = () => reject(new Error('Bestand lezen mislukt'));
    reader.readAsText(file);
  });
}

export function generateId(): string {
  return `node_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
