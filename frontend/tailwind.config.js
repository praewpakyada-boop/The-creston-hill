/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      colors: {
        // The Creston Hill palette, bound to the semantic tokens in index.css
        porcelain: 'rgb(var(--tch-ground) / <alpha-value>)',
        ivory: 'rgb(var(--tch-ivory) / <alpha-value>)',
        limestone: 'rgb(var(--tch-surface-sunken) / <alpha-value>)',
        champagne: 'rgb(var(--tch-champagne) / <alpha-value>)',
        sand: 'rgb(var(--tch-sand) / <alpha-value>)',
        walnut: { DEFAULT: 'rgb(var(--tch-ink) / <alpha-value>)', soft: 'rgb(var(--tch-ink-soft) / <alpha-value>)', muted: 'rgb(var(--tch-ink-small) / <alpha-value>)' },
        bronze: { DEFAULT: 'rgb(var(--tch-accent) / <alpha-value>)', light: 'rgb(var(--tch-accent-soft) / <alpha-value>)' },
        espresso: 'rgb(var(--tch-espresso) / <alpha-value>)',
        parchment: 'rgb(var(--tch-parchment) / <alpha-value>)',
        surface: 'rgb(var(--tch-surface) / <alpha-value>)',
        line: 'rgb(var(--tch-line) / <alpha-value>)',
        // Legacy aliases, mapped onto the palette for components not yet restyled
        cream: 'rgb(var(--tch-ground) / <alpha-value>)',
        parch: 'rgb(var(--tch-ivory) / <alpha-value>)',
        ink: 'rgb(var(--tch-ink) / <alpha-value>)',
        mist: 'rgb(var(--tch-ink-soft) / <alpha-value>)',
        sage: 'rgb(var(--tch-ink-small) / <alpha-value>)',
        moss: 'rgb(var(--tch-sand) / <alpha-value>)',
        gold: 'rgb(var(--tch-accent) / <alpha-value>)',
        honey: 'rgb(var(--tch-champagne) / <alpha-value>)',
        stone: 'rgb(var(--tch-ink-small) / <alpha-value>)',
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
        display: ['"Cormorant Garamond"', '"Noto Serif Thai"', 'Georgia', 'serif'],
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
