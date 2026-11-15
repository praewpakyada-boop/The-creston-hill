/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    // Resolve content patterns relative to this file, not process.cwd().
    // The Vite command is launched from the monorepo root on Vercel.
    content: {
      relative: true,
      files: [
        "./src/**/*.{js,jsx,ts,tsx}",
        "./index.html",
      ],
    },
  theme: {
    extend: {
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      colors: {
        // The Creston Hill palette
        porcelain: '#FBF9F4',
        ivory: '#F5F1E9',
        limestone: '#E8E1D4',
        champagne: '#DCCBAE',
        sand: '#C2AF90',
        walnut: { DEFAULT: '#2F241D', soft: '#5B4A3E', muted: '#76675A' },
        bronze: { DEFAULT: '#8A6A43', light: '#B39470' },
        espresso: '#351712',
        // Legacy aliases, mapped onto the palette for components not yet restyled
        cream: '#FBF9F4',
        parch: '#F5F1E9',
        ink: '#2F241D',
        mist: '#5B4A3E',
        sage: '#76675A',
        moss: '#C2AF90',
        gold: '#8A6A43',
        honey: '#DCCBAE',
        stone: '#8C7D6E',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))'
        }
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', '"Noto Serif Thai"', 'serif'],
        body: ['"DM Sans"', '"Noto Sans Thai"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 24px 48px -12px rgba(47,36,29,0.06)',
        lift: '0 16px 40px -16px rgba(47,36,29,0.18)'
      },
      opacity: {
        8: '0.08',
        12: '0.12',
        92: '0.92',
      },
      transitionTimingFunction: {
        estate: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'slow-zoom': {
          from: { transform: 'scale(1.08)' },
          to: { transform: 'scale(1)' }
        },
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' }
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' }
        }
      },
      animation: {
        'slow-zoom': 'slow-zoom 14s cubic-bezier(0.22, 1, 0.36, 1) both',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out'
      }
    }
  },
  plugins: [require("tailwindcss-animate")],
};
