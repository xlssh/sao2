/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sao: {
          blue: '#00f0ff',       // Primary UI Neon Cyan
          orange: '#ff9c00',     // Secondary UI Alert Orange / Legendary
          green: '#00ff66',      // Healing / Success Green
          purple: '#b026ff',     // Rare Epic Purple
          red: '#ff2a2a',        // Fire Element / HP Danger
          dark: '#0c1322',       // Immersive Deep Blue-Gray Base
          darker: '#060914',     // High-Contrast Deep Backgrounds
          slate: '#162235',      // Card Slate Background
          border: '#1f2e46',     // Default Border Slate
          gold: '#ffd700',       // Gacha/Star Gold
        }
      },
      fontFamily: {
        sao: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'sao-glow': '0 0 10px rgba(0, 240, 255, 0.4)',
        'sao-glow-strong': '0 0 20px rgba(0, 240, 255, 0.8)',
        'sao-glow-orange': '0 0 12px rgba(255, 156, 0, 0.5)',
        'sao-glow-green': '0 0 10px rgba(0, 255, 102, 0.4)',
      },
      animation: {
        'sao-scanline': 'scanline 6s linear infinite',
        'sao-glitch': 'glitch 0.3s ease-in-out infinite alternate',
        'sao-pulse': 'saoPulse 3s infinite ease-in-out',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' }
        },
        saoPulse: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.02)' }
        }
      }
    },
  },
  plugins: [],
}
