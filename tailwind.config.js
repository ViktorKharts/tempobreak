export default {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Override Tailwind's default with your original font
        'sans': ['system-ui', 'Avenir', 'Helvetica', 'Arial',
          'sans-serif'],
      },
      colors: {
        'app-bg': 'var(--color-app-bg)',
        'app-text': 'var(--color-app-text)',
        'button': 'var(--color-button-bg)',
        'button-hover': 'var(--color-button-hover)',
      }
    }
  }
}
