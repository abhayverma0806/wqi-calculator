# Design Brief

## Direction

Cool Serene Scientific — Professional water quality data dashboard with calm, authoritative visual language emphasizing clarity and scientific precision.

## Tone

Calm, data-focused, approachable. No decoration — information hierarchy achieved through cards, zones, and intentional color semantics rooted in water quality states.

## Differentiation

WQI-semantic color tokens: success/good water (teal), warning/degraded (amber/yellow), destructive/poor (red) + compact sidebar + dashboard card grid + Recharts + interactive map + CSV export.

## Color Palette

| Token      | Light OKLCH    | Dark OKLCH      | Role                    |
| ---------- | -------------- | --------------- | ----------------------- |
| background | 0.98 0.008 230 | 0.13 0.012 235  | Primary surface         |
| foreground | 0.18 0.015 230 | 0.92 0.008 235  | Text on background      |
| card       | 1.0 0.004 230  | 0.17 0.014 235  | Elevated card surfaces  |
| primary    | 0.42 0.14 240  | 0.72 0.18 195   | Ocean blue interactive  |
| accent     | 0.6 0.15 170   | 0.68 0.16 170   | Teal water indicators   |
| muted      | 0.94 0.01 230  | 0.21 0.014 235  | Subtle backgrounds      |
| destructive| 0.55 0.22 25   | 0.55 0.22 25    | Poor water quality      |

## Typography

- Display: Space Grotesk — headings, hero labels, WQI score
- Body: Figtree — paragraphs, form labels, data values
- Scale: hero `text-5xl md:text-6xl font-bold`, h2 `text-3xl font-bold`, label `text-sm font-semibold tracking-widest`, body `text-base`

## Elevation & Depth

Card-based hierarchy: `bg-card` with subtle `border-border` and `shadow-sm` on content cards; `bg-background` for page background; `bg-muted/30` for alternating sections and footer areas.

## Structural Zones

| Zone        | Background         | Border            | Notes                      |
| ----------- | ------------------ | ----------------- | -------------------------- |
| Header      | bg-card border-b   | border-border     | Logo, title, mode toggle   |
| Sidebar     | sidebar bg         | sidebar-border    | Navigation, always visible |
| Main        | bg-background      | —                 | Primary content area       |
| Content     | bg-card            | border-border     | Cards in dashboard grid    |
| Footer      | bg-muted/30        | border-t          | Export, info, credits      |

## Spacing & Rhythm

Spacious gaps (gap-6) between dashboard cards; 1rem (16px) padding inside cards; 0.5rem (8px) micro-spacing within form groups. Section rhythm through card clustering and alternating `bg-muted/30` zones.

## Component Patterns

- Buttons: `bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-smooth`
- Cards: `card-elevated` utility (bg-card, border, rounded-lg, shadow-sm)
- Badges: semantic utilities (`badge-success`, `badge-warning`, `badge-destructive`) for WQI categories
- Inputs: `bg-input border border-border rounded-md placeholder-muted-foreground`

## Motion

- Entrance: cards fade in via `opacity-0 animate-fade-in` on mount
- Hover: subtle scale (1.02) and shadow lift on interactive cards
- Recharts: smooth line/bar transitions via native Recharts animation

## Constraints

- Never use raw color literals (`#fff`, `rgb(...)`) — only semantic tokens via CSS variables
- All OKLCH values use raw `L C H` (no wrapper functions) in `:root` and `.dark` blocks
- Chart colors exclusively from `--chart-1` through `--chart-5` mapped to WQI categories
- Sidebar always visible; collapsible on mobile only

## Signature Detail

Water-themed color semantics in every interactive element: green for excellent quality, yellow for good, orange for medium, red for poor — turning the WQI concept into visual language, not just numbers.
