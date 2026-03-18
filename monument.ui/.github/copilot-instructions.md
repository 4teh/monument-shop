# Copilot Instructions for monument.ui

## Project Overview
Monument.ui is a React + TypeScript + Vite application for "Граніт-Майстер" (Granite-Master), a Ukrainian monument/memorial company. The project is a product catalog UI built with modern React practices.

## Tech Stack & Build
- **Frontend**: React 19.2, TypeScript ~5.9.3
- **Build Tool**: Vite 8.0 with @vitejs/plugin-react-swc (SWC for fast compilation)
- **Styling**: Tailwind CSS (based on utility class usage)
- **Linting**: ESLint with typescript-eslint and react-hooks plugin
- **Development**: Full HMR support, fast refresh enabled

### Essential Commands
```bash
npm run dev      # Start Vite dev server with HMR
npm run build    # TypeScript check (tsc -b) + Vite production build
npm run lint     # Run ESLint across all files
npm run preview  # Preview production build locally
```

## Architecture & File Organization

### Directory Structure
- `src/pages/` - Page components (e.g., Home.tsx as main container)
- `src/components/common/` - Shared UI components (Header, Footer, etc.)
- `src/services/` - **Empty by design** - intended for API calls, business logic, and data fetching
- `src/assets/` - Images, icons, fonts
- `vite.config.ts` - Uses React SWC plugin (not Babel)
- `eslint.config.js` - Flat config with recommended TS rules

### Component Patterns
1. **Named Exports**: Use `export const ComponentName: React.FC = () => {}` pattern
2. **Props Typing**: Always type component props with interfaces/types
3. **Structure**: Pages act as containers → compose multiple feature-specific components
4. **Styling**: Tailwind CSS with explicit utility classes (e.g., `bg-white shadow-sm sticky top-0`)

### Example Component Structure (from Header.tsx)
```tsx
export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Navigation and branding */}
    </header>
  );
};
```

## Key Patterns & Conventions

### Language & Content
- **Application language**: Ukrainian (Українська)
- Comments and UI text use Ukrainian throughout
- Company name: "Граніт-Майстер" (Granite-Master)

### Styling Approach
- **Tailwind-first**: All styling uses Tailwind CSS utility classes
- **Layout**: Uses max-width container pattern (e.g., `max-w-7xl mx-auto`)
- **Responsive**: Classes like `hidden md:flex` for responsive behavior
- **Z-index**: Sticky header uses `z-50` for proper stacking

### State & Logic
- Services folder is empty - **new API/business logic should go in `src/services/`**
- Currently using React hooks pattern (no Redux/Context yet)
- Components are mostly presentational

## Integration Points & Dependencies

### External Dependencies
- **React DOM**: Uses StrictMode in production for development warnings
- **Vite Plugins**: Relies on @vitejs/plugin-react-swc for Fast Refresh
- **React Hooks ESLint**: plugin-react-hooks validates dependency arrays

### TypeScript Configuration
- Separate configs: `tsconfig.app.json` (app code), `tsconfig.node.json` (build config)
- Built with ES2020 target
- Browser globals enabled

## Development Workflow

### Before Making Changes
1. Run `npm run lint` to check for existing linting issues
2. Ensure TypeScript compiles: `npm run build` (includes `tsc -b` check)
3. Test changes with `npm run dev` local server

### Component Development
1. Create new components in appropriate folder (pages/ or components/common/)
2. Use React.FC typing with props interface
3. Export as named export
4. Use Tailwind CSS for all styling
5. Add descriptive comments for complex logic (Ukrainian or English acceptable)

### Code Quality
- ESLint enforces React Hooks rules and TypeScript best practices
- React Refresh enabled for fast feedback loop
- No production builds should have linting warnings

## Special Considerations

### Common Pitfalls
- ⚠️ Don't use Babel plugins in vite.config.ts - SWC handles compilation
- ⚠️ CSS Modules not configured - use Tailwind CSS instead
- ⚠️ services/ folder exists but is empty - use it for API calls, don't scatter logic
- ⚠️ Component library still early stage - expect placeholder components (HeroSection, SearchAndFilter, WhyUs in Home.tsx are temporary)

### Performance Notes
- SWC provides faster builds than Babel
- React 19.2 with StrictMode catches development issues early
- HMR enabled for development - changes reflect immediately

## Adding New Features

### New Page Template
```tsx
// src/pages/YourPage.tsx
import React from 'react';
import { Header } from '../components/common/Header';

export const YourPage: React.FC = () => {
  return (
    <div className="app-container">
      <Header />
      <main>{/* Page content */}</main>
    </div>
  );
};
```

### New Service Template
```tsx
// src/services/api.ts
export const fetchProducts = async () => {
  // API call logic here
};
```

### Styling: Use Tailwind Classes
Always use Tailwind for styling - don't create CSS files unless necessary for global resets or animations.
