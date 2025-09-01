# Agent Guidelines for Tempobreak

## Commands
- **Build**: `npm run build` (runs TypeScript compilation + Vite build)  
- **Lint**: `npm run lint` (ESLint with TypeScript, React hooks, React refresh)
- **Dev**: `npm run dev` (Vite dev server)
- **Preview**: `npm run preview` (preview built app)
- **No tests configured** - suggest adding testing setup if needed

## Code Style
- **Language**: TypeScript (strict mode, ES2022 target)
- **Framework**: React 19 + Vite + TailwindCSS  
- **Imports**: Use relative imports with explicit extensions for local files
- **Components**: Function components with TypeScript props interface inline `{ prop: Type }`
- **State**: useState with explicit type annotations when needed
- **Naming**: PascalCase for components, camelCase for variables/functions
- **Files**: Component files in `src/components/[name]/[Name].tsx` with matching CSS
- **Exports**: Default exports for components, named exports for utilities

## TypeScript Config
- Strict mode enabled with noUnusedLocals, noUnusedParameters
- JSX: react-jsx, ES2022 libs, bundler module resolution
- Always run `npm run lint` and `npm run build` before completing tasks