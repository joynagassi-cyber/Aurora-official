import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        au: {
          ink: 'var(--au-ink)', muted: 'var(--au-muted)', faint: 'var(--au-faint)',
          line: 'var(--au-line)', paper: 'var(--au-paper)', surface: 'var(--au-surface)',
          'surface-2': 'var(--au-surface-2)', primary: 'var(--au-primary)',
          'primary-soft': 'var(--au-primary-soft)', accent: 'var(--au-accent)',
          night: 'var(--au-night)', 'night-text': 'var(--au-night-text)',
          'night-muted': 'var(--au-night-muted)', 'night-raised': 'var(--au-night-raised)',
        },
      },
      borderRadius: { au: 'var(--au-r-md)', 'au-lg': 'var(--au-r-lg)', pill: 'var(--au-r-pill)' },
      boxShadow: { card: 'var(--au-shadow-card)', float: 'var(--au-shadow-float)' },
      fontFamily: { sans: ['var(--au-font)'] },
      spacing: { rail: 'var(--au-rail-w)' },
    },
  },
  plugins: [],
}

export default config
