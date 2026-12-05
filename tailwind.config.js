/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: '#EEF1F4',
        ink: { DEFAULT: '#17202E', soft: '#4A5568', faint: '#7B8794' },
        line: '#D9DEE5',
        door: { DEFAULT: '#0F766E', dark: '#0B5C56', tint: '#E3F2F0' },
        slot: { DEFAULT: '#F4B740', tint: '#FDF3DC' },
        clash: { DEFAULT: '#D94F4F', tint: '#FBEAEA' },
      },
      boxShadow: {
        plate: '0 1px 0 rgba(23,32,46,0.04), 0 8px 24px -12px rgba(23,32,46,0.18)',
      },
      keyframes: {
        reveal: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        reveal: 'reveal 220ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
        pop: 'pop 160ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
      },
    },
  },
  plugins: [],
};
