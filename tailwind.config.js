/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'ide-editor': '#1E1E1E',
        'ide-sidebar': '#252526',
        'ide-activity': '#333333',
        'ide-tabs-inactive': '#2D2D2D',
        'ide-border': '#3C3C3C',
        'ide-text': '#D4D4D4',
        'ide-muted': '#858585',
        'ide-accent': '#007ACC',
        'ide-cursor-purple': '#6C38BC',
        'ide-selection': '#264F78',
        'ide-keyword': '#569CD6',
        'ide-string': '#CE9178',
        'ide-comment': '#6A9955',
        'ide-function': '#DCDCAA',
        'ide-type': '#4EC9B0',
        'ide-number': '#B5CEA8',
        'ide-error': '#F14C4C',
        'ide-warning': '#CCA700',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
        ui: ['-apple-system', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
