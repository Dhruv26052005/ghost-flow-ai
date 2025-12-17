/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // GhostFlow AI Color System (Exact specification)
        background: {
          main: '#0B0F1A',
          panel: '#0F172A',
        },
        border: {
          subtle: '#1F2937',
        },
        accent: {
          primary: '#7C7CFF',   // Electric Indigo
          secondary: '#22D3EE', // Cyan
        },
        status: {
          success: '#22C55E',   // SUCCESS
          error: '#F43F5E',     // FAILED
          recovered: '#22D3EE',  // RECOVERED
        },
        text: {
          primary: '#E5E7EB',
          secondary: '#9CA3AF',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #7C7CFF, #22D3EE)',
      }
    },
  },
  plugins: [],
}
