export const theme = {
  colors: {
    background:    '#18181b',   // main page background
    surface:       '#222228',   // card / panel background
    surfaceHover:  '#2a2a32',   // hover state for cards
    border:        '#2e2e38',   // subtle dividers
    primary:       '#3B4FE0',   // TIAI brand blue — buttons, accents, links
    primaryHover:  '#2f3fcb',   // darker blue on hover
    textPrimary:   '#ffffff',   // headings
    textSecondary: '#9ca3af',   // body / labels
    positive:      '#22c55e',   // gains, positive P&L
    negative:      '#ef4444',   // losses, negative P&L
    badge:         '#1e2a6e',   // badge background (e.g. "Live", "Beta")
  },
  fonts: {
    sans: 'Inter, system-ui, sans-serif',    // UI text
    mono: 'JetBrains Mono, monospace',       // prices, numbers, tickers
  },
} as const

export type ThemeColors = typeof theme.colors
export type ThemeFonts = typeof theme.fonts
