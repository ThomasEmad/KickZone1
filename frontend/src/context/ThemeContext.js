import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // Get theme from localStorage or default to 'dark'
    const savedTheme = localStorage.getItem('kickzone-theme');
    return savedTheme || 'dark';
  });

  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement;
    
    // Add transition class for smooth theme switching
    if (isTransitioning) {
      root.classList.add('theme-transitioning');
    } else {
      root.classList.remove('theme-transitioning');
    }

    // Set theme attribute
    root.setAttribute('data-theme', theme);
    
    // Save to localStorage
    localStorage.setItem('kickzone-theme', theme);
  }, [theme, isTransitioning]);

  const toggleTheme = () => {
    setIsTransitioning(true);
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
    
    // Remove transition class after animation
    setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
  };

  const value = {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
    isTransitioning
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};