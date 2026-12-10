/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      // Culorile Readar din Figma, din variabilele din src/global.css (Washi ziua, Yoru noaptea)
      colors: {
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          muted: 'rgb(var(--ink-muted) / <alpha-value>)',
          whisper: 'rgb(var(--ink-whisper) / <alpha-value>)',
        },
        indigo: 'rgb(var(--indigo) / <alpha-value>)',
        fold: 'rgb(var(--fold) / <alpha-value>)',
        sakura: 'rgb(var(--sakura) / <alpha-value>)',
        momiji: { DEFAULT: 'rgb(var(--momiji) / <alpha-value>)', ink: 'rgb(var(--momiji-ink) / <alpha-value>)' },
        matcha: 'rgb(var(--matcha) / <alpha-value>)',
        kinako: { DEFAULT: 'rgb(var(--kinako) / <alpha-value>)', ink: 'rgb(var(--kinako-ink) / <alpha-value>)' },
        paper: { DEFAULT: 'rgb(var(--paper) / <alpha-value>)', raised: 'rgb(var(--paper-raised) / <alpha-value>)' },
        'on-brand': 'rgb(var(--on-brand) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        mist: 'rgb(var(--mist) / <alpha-value>)',
      },
      // Fiecare greutate e o familie separată în React Native
      fontFamily: {
        // Titluri: Adobe Garamond Pro -> EB Garamond
        display: ['EBGaramond_400Regular'],
        'display-italic': ['EBGaramond_400Regular_Italic'],
        'display-semibold': ['EBGaramond_600SemiBold'],
        // Text și interfață: Acumin Pro -> Inter
        'sans-light': ['Inter_300Light'],
        sans: ['Inter_400Regular'],
        'sans-medium': ['Inter_500Medium'],
        'sans-semibold': ['Inter_600SemiBold'],
        // Accente japoneze: Source Han Serif JP -> Noto Serif JP
        jp: ['NotoSerifJP_500Medium'],
      },
      // Stilurile de text din Figma
      fontSize: {
        body: ['16px', { lineHeight: '25.6px' }],
        'body-lg': ['17px', { lineHeight: '27.2px' }],
        caption: ['13px', { lineHeight: '18.85px' }],
        label: ['12px', { lineHeight: '15.6px', letterSpacing: '1.92px' }],
        helper: ['14px', { lineHeight: '25.9px', letterSpacing: '0.28px' }],
        // Titluri pentru ecranele aplicației (Auth / Onboarding din Figma)
        h3: ['24px', { lineHeight: '30px' }],
        h2: ['32px', { lineHeight: '37.8px' }],
        h1: ['40px', { lineHeight: '45px' }],
      },
      borderRadius: {
        card: '28px',
      },
    },
  },
  plugins: [],
};
