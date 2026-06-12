import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],

  theme: {
    extend: {
      // ── Typography ─────────────────────────────────────────
      fontFamily: {
        display: ['Bebas Neue', 'Arial Narrow', 'Arial', 'sans-serif'],
        body:    ['DM Sans', 'Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
        mono:    ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
      },

      // ── Color Palette ──────────────────────────────────────
      colors: {
        // Backgrounds
        bg: {
          DEFAULT: '#000008',
          2:       '#03030f',
          3:       '#060618',
        },

        // Primary — Electric Indigo
        primary: {
          DEFAULT: '#4f46e5',
          light:   '#818cf8',
          dark:    '#3730a3',
          50:      '#eef2ff',
          100:     '#e0e7ff',
          200:     '#c7d2fe',
          300:     '#a5b4fc',
          400:     '#818cf8',
          500:     '#6366f1',
          600:     '#4f46e5',
          700:     '#4338ca',
          800:     '#3730a3',
          900:     '#312e81',
          950:     '#1e1b4b',
        },

        // Accent — Electric Cyan
        accent: {
          DEFAULT: '#06b6d4',
          light:   '#67e8f9',
          dark:    '#0891b2',
          50:      '#ecfeff',
          100:     '#cffafe',
          200:     '#a5f3fc',
          300:     '#67e8f9',
          400:     '#22d3ee',
          500:     '#06b6d4',
          600:     '#0891b2',
          700:     '#0e7490',
          800:     '#155e75',
          900:     '#164e63',
          950:     '#083344',
        },

        // Highlight — Electric Violet
        highlight: {
          DEFAULT: '#a855f7',
          light:   '#d8b4fe',
          dark:    '#7c3aed',
          50:      '#faf5ff',
          100:     '#f3e8ff',
          200:     '#e9d5ff',
          300:     '#d8b4fe',
          400:     '#c084fc',
          500:     '#a855f7',
          600:     '#9333ea',
          700:     '#7c3aed',
          800:     '#6b21a8',
          900:     '#581c87',
        },

        // Text
        muted:  '#94a3b8',
        subtle: '#475569',
      },

      // ── Background Gradients as Utilities ──────────────────
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
        'gradient-reverse': 'linear-gradient(135deg, #06b6d4 0%, #4f46e5 100%)',
        'gradient-violet':  'linear-gradient(135deg, #4f46e5 0%, #a855f7 100%)',
        'gradient-bg':      'linear-gradient(180deg, #000008 0%, #03030f 50%, #060618 100%)',
        'gradient-radial':  'radial-gradient(ellipse at center, var(--tw-gradient-stops))',
        'gradient-conic':   'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },

      // ── Spacing ────────────────────────────────────────────
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '88': '22rem',
        '96': '24rem',
        '112': '28rem',
        '128': '32rem',
      },

      // ── Border Radius ──────────────────────────────────────
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },

      // ── Box Shadows (Glow) ─────────────────────────────────
      boxShadow: {
        'glow':         '0 0 20px rgba(79, 70, 229, 0.35)',
        'glow-md':      '0 0 40px rgba(79, 70, 229, 0.4), 0 0 80px rgba(79, 70, 229, 0.2)',
        'glow-lg':      '0 0 60px rgba(79, 70, 229, 0.5), 0 0 120px rgba(79, 70, 229, 0.25)',
        'glow-cyan':    '0 0 20px rgba(6, 182, 212, 0.35)',
        'glow-cyan-md': '0 0 40px rgba(6, 182, 212, 0.4), 0 0 80px rgba(6, 182, 212, 0.2)',
        'glow-violet':  '0 0 20px rgba(168, 85, 247, 0.35)',
        'inner-glow':   'inset 0 0 20px rgba(79, 70, 229, 0.1)',
      },

      // ── Animations ─────────────────────────────────────────
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        'pulse-glow': {
          '0%, 100%': {
            boxShadow: '0 0 10px rgba(79,70,229,0.35), 0 0 20px rgba(79,70,229,0.35)',
          },
          '50%': {
            boxShadow: '0 0 30px rgba(79,70,229,0.5), 0 0 60px rgba(79,70,229,0.3)',
          },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition:  '200% center' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(360deg)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0' },
        },
      },

      animation: {
        'fade-in':      'fadeIn 0.6s ease-out forwards',
        'slide-up':     'slideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'float':        'float 4s ease-in-out infinite',
        'pulse-glow':   'pulse-glow 2.5s ease-in-out infinite',
        'shimmer':      'shimmer 1.5s linear infinite',
        'spin-slow':    'spin-slow 12s linear infinite',
        'blink':        'blink 1s step-end infinite',
      },

      // ── Transition Timing ──────────────────────────────────
      transitionTimingFunction: {
        'spring':   'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'smooth':   'cubic-bezier(0.4, 0, 0.2, 1)',
        'snappy':   'cubic-bezier(0.22, 1, 0.36, 1)',
      },

      // ── Blur ───────────────────────────────────────────────
      backdropBlur: {
        xs: '2px',
      },

      // ── Z-Index ────────────────────────────────────────────
      zIndex: {
        '60':  '60',
        '70':  '70',
        '80':  '80',
        '90':  '90',
        '100': '100',
      },
    },
  },

  plugins: [],
};

export default config;
