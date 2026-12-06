/** @type {import('tailwindcss').Config} */

// Design tokens for prefabhomes.uk.com
// Brand amber stays as the single accent. Pages are pure white. Dark bands are a warm
// charcoal (taken from the black standing-seam cladding in the house renders), which
// replaces Tailwind's blue-grey so every existing `gray-*` class picks it up.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        heading: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        body: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#ffbf00', // brand amber: fills, markers, text on dark
          hover: '#f2b500',
          dark: '#e0a700', // pressed state
          soft: '#fff6d6', // tinted surface
          ink: '#7a5600', // amber for text and icons on light surfaces (6.6:1 on white)
        },
        // Light end is neutral (no cream cast): pages are pure white, these are only
        // for hairlines, placeholders and hover states. Dark end is the warm charcoal.
        gray: {
          50: '#fafafa',
          100: '#f3f3f3',
          200: '#e6e6e5',
          300: '#d2d2d0',
          400: '#a3a29f',
          500: '#757470',
          600: '#565551',
          700: '#3f3e3a',
          800: '#2a2927',
          900: '#1a1a18',
          950: '#0f0f0e',
        },
        // shadcn/ui compatibility
        background: '#ffffff',
        foreground: '#1a1a18',
        'primary-foreground': '#1a1a18',
      },
      // One family of soft corners: controls 10px, pictures and cards 14px, large panels 18px.
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '10px',
        xl: '14px',
        '2xl': '18px',
        '3xl': '24px',
      },
      // Low, warm shadows. A hairline ring does most of the work; depth is a hint.
      boxShadow: {
        sm: '0 0 0 1px rgb(26 26 24 / 0.06)',
        DEFAULT: '0 0 0 1px rgb(26 26 24 / 0.06), 0 1px 2px rgb(26 26 24 / 0.05)',
        md: '0 0 0 1px rgb(26 26 24 / 0.06), 0 4px 12px -6px rgb(26 26 24 / 0.12)',
        lg: '0 0 0 1px rgb(26 26 24 / 0.06), 0 10px 24px -14px rgb(26 26 24 / 0.2)',
        xl: '0 0 0 1px rgb(26 26 24 / 0.07), 0 18px 36px -18px rgb(26 26 24 / 0.26)',
        '2xl': '0 0 0 1px rgb(26 26 24 / 0.08), 0 28px 56px -24px rgb(26 26 24 / 0.34)',
      },
      maxWidth: {
        // In rem so the column grows with the root size on large screens (see index.css):
        // 1408px on laptops, about 1560px at 1920 wide, 1760px at 2560 wide.
        site: '88rem',
        prose: '68ch',
      },
      letterSpacing: {
        label: '0.14em',
      },
      transitionTimingFunction: {
        'out-quint': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      animation: {
        'border-beam': 'border-beam calc(var(--duration)*1s) infinite linear',
      },
      keyframes: {
        'border-beam': {
          '100%': {
            'offset-distance': '100%',
          },
        },
      },
    },
  },
  plugins: [],
};
