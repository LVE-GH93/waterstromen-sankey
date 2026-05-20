# WaterStromen Sankey Visualisatie

Een interactieve webapplicatie voor het visualiseren van waterstromen binnen een stroomgebied of waterschap, gebouwd met React + TypeScript + Vite.

## Functies

- **Interactief Sankey-diagram** met drag-and-drop, zoom en pan
- **6 voorbeeldscenario's**: Traditionele waterketen, Circulaire waterketen, Droogtescenario, Waterhergebruik Industrie, Decentrale Zuivering, Klimaatadaptieve Wijk
- **Visuele editor**: nodes en stromen toevoegen, bewerken en verwijderen
- **KPI-dashboard**: hergebruik %, verlies %, circulariteitsscore, effluentbenutting
- **Export**: PNG en JSON
- **Import**: laad eigen JSON-bestanden
- **Dark mode**

## Lokaal draaien

```bash
# Installeer afhankelijkheden
npm install

# Start ontwikkelserver
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in je browser.

## Bouwen en deployen

```bash
# Maak een productie-build
npm run build

# Preview de build lokaal
npm run preview
```

### GitHub Pages deployment

1. Maak een GitHub-repository aan en push de code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/GEBRUIKER/REPO.git
   git push -u origin main
   ```

2. Ga in je repository naar **Settings → Pages → Source** en kies **GitHub Actions**.

3. De workflow in `.github/workflows/deploy.yml` bouwt en deployt automatisch bij elke push naar `main`.

4. De applicatie is beschikbaar op `https://GEBRUIKER.github.io/REPO/`

## Projectstructuur

```
src/
├── components/
│   ├── SankeyDiagram.tsx  # Kern SVG-visualisatie
│   ├── Sidebar.tsx        # Bewerkingspaneel
│   ├── Toolbar.tsx        # Bovenste balk
│   ├── KPIBar.tsx         # Onderste KPI-balk
│   ├── Legend.tsx         # Legenda
│   └── ScenarioModal.tsx  # Scenario-kiezer
├── data/
│   ├── categories.ts      # Waterstroom-categorieën
│   └── scenarios.ts       # Voorbeeldscenario's
├── types/
│   └── index.ts           # TypeScript-types
└── utils/
    ├── kpi.ts             # KPI-berekeningen
    ├── sankey.ts          # D3-sankey layout
    └── export.ts          # Export/import hulpfuncties
```

## Nieuwe waterstromen toevoegen

Open `src/data/scenarios.ts` en voeg een nieuw scenario toe aan de `SCENARIOS`-array:

```typescript
{
  id: 'mijn-scenario',
  name: 'Mijn Scenario',
  description: 'Omschrijving van het scenario',
  icon: '🌊',
  data: {
    meta: { name: 'Mijn Scenario', description: '...', unit: 'Mm³/jaar' },
    nodes: [
      { id: 'node1', name: 'Bron', category: 'bron', color: '#0369a1' },
      // meer nodes...
    ],
    links: [
      { id: 'l1', source: 'node1', target: 'node2', value: 10 },
      // meer stromen...
    ],
  },
}
```

Beschikbare categorieën: `bron`, `hemelwater`, `grondwater`, `oppervlaktewater`, `drinkwater`, `industriewater`, `afvalwater`, `riool`, `zuivering`, `hergebruik`, `verlies`, `slib`, `overig`

## Technologie

- [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) voor build tooling
- [TailwindCSS](https://tailwindcss.com/) voor styling
- [D3-sankey](https://github.com/d3/d3-sankey) voor diagram layout
- [Lucide React](https://lucide.dev/) voor iconen
- [html2canvas](https://html2canvas.hertzen.com/) voor PNG export
- [GitHub Actions](https://github.com/features/actions) voor CI/CD
