/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'warm-white': '#FAF8F5',
        cream: '#F4EFE6',
        beige: '#EAE2D6',
        sand: '#D9CEBD',
        taupe: '#9C8E7D',
        charcoal: '#1F1D1B',
        'charcoal-light': '#4A453F',
        bronze: '#9A7B4F',
        gold: '#B08D57',
        'gold-light': '#C9A978',
        espresso: '#2C2621',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        luxury: '0 20px 50px -12px rgba(31, 29, 27, 0.08)',
        card: '0 4px 24px -4px rgba(31, 29, 27, 0.06)',
        panel: '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
      },
    },
  },
  plugins: [],
};
