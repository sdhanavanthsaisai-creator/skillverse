import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './features/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#090B16',
        surface: '#15192B',
        'surface-2': '#1C2238',
        'surface-3': '#232A44',
        line: '#262E4D',
        ink: '#F0F2FF',
        muted: '#9299B5',
        primary: {
          DEFAULT: '#7057FF',
          soft: '#8E7BFF',
          dim: '#2A2350',
        },
        secondary: {
          DEFAULT: '#00D6C9',
          dim: '#0B3B3D',
        },
        success: '#37D67A',
        warning: '#FFB547',
        danger: '#FF5C7A',
      },
      fontFamily: {
        sans: ['"Space Grotesk Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 48px -12px rgba(112, 87, 255, 0.6)',
        'glow-secondary': '0 0 48px -14px rgba(0, 214, 201, 0.5)',
        card: '0 28px 70px -36px rgba(0, 0, 0, 0.85)',
        inset: 'inset 0 1px 0 0 rgba(240, 242, 255, 0.06)',
      },
      backgroundImage: {
        'grid-voxel':
          'linear-gradient(to right, rgba(146, 153, 181, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(146, 153, 181, 0.07) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-voxel': '44px 44px',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0) rotate(-1deg)' },
          '50%': { transform: 'translateY(-16px) rotate(1deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float-slow 9s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
        'pulse-ring': 'pulse-ring 2.2s cubic-bezier(0.2, 0.6, 0.4, 1) infinite',
        'spin-slow': 'spin-slow 18s linear infinite',
        blink: 'blink 1s step-end infinite',
      },
    },
  },
  plugins: [],
};

export default config;
