export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        darkspace: {
          900: '#070a13',
          850: '#0b111e',
          800: '#121a2e',
          750: '#1b253f',
          700: '#243254',
        }
      },
      boxShadow: {
        soft: '0 12px 45px rgba(0, 0, 0, 0.35)',
        glow: '0 0 30px rgba(139, 92, 246, 0.15)',
        'glow-cyan': '0 0 30px rgba(6, 182, 212, 0.2)',
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.45)',
        'glass-inset': 'inset 0 1px 1px rgba(255, 255, 255, 0.05)',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 10s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        }
      }
    },
  },
  plugins: [],
};
