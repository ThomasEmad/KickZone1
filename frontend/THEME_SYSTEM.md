# KickZone Theme System Documentation

## Overview

The KickZone theme system is built on CSS custom properties (CSS variables) to provide a unified, maintainable design system across all components and pages. This system ensures visual consistency, enables easy theming, and supports responsive design patterns.

## Theme Architecture

### Core Files

- **`src/index.css`** - Main theme variables and base styles
- **`src/styles/global.css`** - Global utilities and base component styles
- **`src/context/ThemeContext.js`** - React theme context for dynamic switching

### Theme Variables Structure

#### Colors

```css
/* Primary Colors - Sports Blue */
--primary-color: #0EA5E9;
--primary-dark: #0369A1;
--primary-light: #38BDF8;
--primary-rgb: 14, 165, 233;

/* Secondary Colors - Football Green */
--secondary-color: #10B981;
--secondary-dark: #059669;
--secondary-light: #34D399;
--secondary-rgb: 16, 185, 129;

/* Accent Colors - Energy Orange */
--accent-color: #F59E0B;
--accent-dark: #D97706;
--accent-light: #FBBF24;
--accent-rgb: 245, 158, 11;

/* Status Colors */
--success-color: #10B981;
--success-dark: #059669;
--success-light: #34D399;
--success-rgb: 16, 185, 129;

--warning-color: #F59E0B;
--warning-dark: #D97706;
--warning-light: #FBBF24;
--warning-rgb: 245, 158, 11;

--danger-color: #EF4444;
--danger-dark: #DC2626;
--danger-light: #F87171;
--danger-rgb: 239, 68, 68;

--info-color: #06B6D4;
--info-dark: #0891B2;
--info-light: #22D3EE;
--info-rgb: 6, 182, 212;
```

#### Background Colors

```css
--bg-primary: #0F172A;
--bg-secondary: #1E293B;
--bg-tertiary: #334155;
--bg-surface: #475569;
--bg-overlay: rgba(15, 23, 42, 0.85);
```

#### Text Colors

```css
--text-primary: #F8FAFC;
--text-secondary: #CBD5E1;
--text-muted: #94A3B8;
--text-inverse: #0F172A;
```

#### Border Colors

```css
--border-primary: #475569;
--border-secondary: #334155;
--border-accent: rgba(var(--primary-rgb), 0.4);
```

#### Gradients

```css
--gradient-primary: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
--gradient-surface: linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-secondary) 100%);
--gradient-overlay: linear-gradient(135deg, rgba(var(--primary-rgb), 0.15) 0%, rgba(var(--secondary-rgb), 0.1) 100%);
--gradient-energy: linear-gradient(135deg, var(--accent-color) 0%, var(--warning-color) 100%);
```

#### Shadows

```css
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.3);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -1px rgba(0, 0, 0, 0.3);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -2px rgba(0, 0, 0, 0.4);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.6), 0 10px 10px -5px rgba(0, 0, 0, 0.4);
--shadow-glow: 0 0 20px rgba(var(--primary-rgb), 0.4);
--shadow-glow-secondary: 0 0 20px rgba(var(--secondary-rgb), 0.3);
```

#### Spacing

```css
--space-xs: 0.25rem;
--space-sm: 0.5rem;
--space-md: 1rem;
--space-lg: 1.5rem;
--space-xl: 2rem;
--space-2xl: 3rem;
```

#### Border Radius

```css
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;
--radius-xl: 16px;
--radius-full: 9999px;
```

#### Typography

```css
--font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;

--font-size-xs: 0.75rem;
--font-size-sm: 0.875rem;
--font-size-base: 1rem;
--font-size-lg: 1.125rem;
--font-size-xl: 1.25rem;
--font-size-2xl: 1.5rem;
--font-size-3xl: 1.875rem;
--font-size-4xl: 2.25rem;
```

#### Transitions

```css
--transition-fast: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
--transition-normal: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
--transition-slow: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
```

#### Z-Index

```css
--z-dropdown: 1000;
--z-sticky: 1020;
--z-fixed: 1030;
--z-modal-backdrop: 1040;
--z-modal: 1050;
--z-popover: 1060;
--z-tooltip: 1070;
--z-toast: 1080;
```

## Component Design Patterns

### Card Components

All card components follow a consistent pattern:

```css
.component-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  transition: var(--transition-normal);
  position: relative;
  overflow: hidden;
}

.component-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--gradient-overlay);
  opacity: 0;
  transition: var(--transition-normal);
}

.component-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--border-accent);
}

.component-card:hover::before {
  opacity: 1;
}
```

### Button Components

Modern button system with consistent styling:

```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  font-weight: 500;
  font-size: var(--font-size-sm);
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-md);
  transition: var(--transition-normal);
  position: relative;
  overflow: hidden;
  min-height: 40px;
}

.btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transition: left 0.5s;
}

.btn:hover::before {
  left: 100%;
}

.btn-primary {
  background: var(--gradient-primary);
  color: var(--text-inverse);
  box-shadow: var(--shadow-sm);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-glow);
  filter: brightness(1.1);
}
```

### Form Components

Consistent form styling:

```css
.form-control {
  display: block;
  width: 100%;
  padding: var(--space-md) var(--space-lg);
  font-size: var(--font-size-base);
  color: var(--text-primary);
  background-color: var(--bg-secondary);
  border: 2px solid var(--border-primary);
  border-radius: var(--radius-md);
  transition: var(--transition-normal);
}

.form-control:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.1);
  outline: none;
  background-color: var(--bg-tertiary);
}
```

## Responsive Design

### Breakpoints

The system uses consistent responsive breakpoints:

```css
/* Mobile First Approach */
@media (max-width: 576px) { /* Extra Small devices */ }
@media (max-width: 768px) { /* Small devices */ }
@media (max-width: 992px) { /* Medium devices */ }
@media (max-width: 1200px) { /* Large devices */ }
```

### Responsive Patterns

```css
/* Grid Responsive */
.component-grid {
  display: grid;
  gap: var(--space-lg);
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
}

@media (max-width: 768px) {
  .component-grid {
    grid-template-columns: 1fr;
    gap: var(--space-md);
  }
}

/* Container Responsive */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--space-lg);
}

@media (max-width: 768px) {
  .container {
    padding: 0 var(--space-md);
  }
}
```

## Theme Switching

The theme system supports dynamic switching between light and dark themes through the React ThemeContext:

```javascript
const { theme, isDark, toggleTheme } = useTheme();
```

Theme switching is handled by updating the `data-theme` attribute on the document element, and CSS uses attribute selectors for theme-specific styles.

## Usage Guidelines

### DO ✅

- Always use theme variables instead of hardcoded values
- Follow the established component patterns
- Use consistent spacing and border radius values
- Apply hover effects using the defined transitions
- Use semantic color variables (e.g., `var(--danger-color)` for error states)

### DON'T ❌

- Never use hardcoded color values like `#fff`, `#333`, `#007bff`
- Don't use fixed pixel values for spacing, use CSS variables
- Avoid inconsistent border radius values
- Don't forget to include hover states and transitions
- Never hardcode responsive breakpoints in individual components

## Common Patterns

### Status Badges

```css
.badge-success {
  background: rgba(var(--success-rgb), 0.2);
  color: var(--success-color);
  border: 1px solid rgba(var(--success-rgb), 0.3);
}

.badge-warning {
  background: rgba(var(--warning-rgb), 0.2);
  color: var(--warning-color);
  border: 1px solid rgba(var(--warning-rgb), 0.3);
}

.badge-danger {
  background: rgba(var(--danger-rgb), 0.2);
  color: var(--danger-color);
  border: 1px solid rgba(var(--danger-rgb), 0.3);
}
```

### Loading States

```css
.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border-primary);
  border-top: 3px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
```

### Interactive Elements

```css
.interactive {
  cursor: pointer;
  transition: var(--transition-normal);
}

.interactive:hover {
  transform: translateY(-2px);
}
```

## Animation System

The theme includes a comprehensive animation system with utility classes:

```css
/* Basic Animations */
.fade-in { animation: fadeIn 0.3s ease-out; }
.slide-up { animation: slideUp 0.3s ease-out; }
.scale-in { animation: scaleIn 0.2s ease-out; }

/* Advanced Animations */
.fade-in-up { animation: fadeInUp 0.6s ease-out; }
.zoom-in { animation: zoomIn 0.6s ease-out; }
.rotate-in { animation: rotateIn 0.6s ease-out; }
```

## Validation

To ensure theme consistency:

1. **No hardcoded values**: Search for hex colors and replace with theme variables
2. **Consistent spacing**: Use CSS variables for all spacing
3. **Uniform breakpoints**: Use the defined responsive breakpoints
4. **Semantic naming**: Use meaningful variable names that describe purpose
5. **Component patterns**: Follow established patterns for cards, buttons, forms

## Migration Guide

When adding new components:

1. Start with the base card pattern if it's a card-like component
2. Use theme variables for all styling
3. Include hover effects and transitions
4. Add responsive design patterns
5. Test with both light and dark themes
6. Follow the established naming conventions

## Performance Considerations

- CSS custom properties are computed at used-value time, not at cascade time
- Use `var()` fallbacks for better browser compatibility
- Group related variables together for better maintainability
- Consider using CSS containment for complex components

This theme system ensures visual consistency, maintainability, and a professional user experience across the entire KickZone application.