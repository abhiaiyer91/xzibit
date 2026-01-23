# Task: Configure Tailwind CSS

**Category:** Frontend

## Description

Set up Tailwind CSS in the client package for rapid UI development. Tailwind's utility-first approach allows us to build the chat interface and layout quickly without writing custom CSS.

## Acceptance Criteria

- [ ] Tailwind CSS is installed in client package
- [ ] `tailwind.config.js` is created with content paths
- [ ] PostCSS is configured
- [ ] Base styles are imported in main CSS file
- [ ] Tailwind classes work in components (test with a colored div)
- [ ] Dark theme colors are configured for our premium aesthetic

## Implementation Details

Install dependencies:
```bash
pnpm add -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Configure for dark premium theme:
```javascript
// tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        garage: {
          bg: '#0a0a0a',
          surface: '#141414',
          border: '#262626',
          text: '#e5e5e5',
          muted: '#737373',
        }
      }
    }
  }
}
```

## Dependencies

- R0-02: Set Up Client Package
