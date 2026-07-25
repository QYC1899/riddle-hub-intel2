import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type ThemeName = 'classic' | 'apple' | 'dark' | 'developer';

export interface Theme {
  name: ThemeName;
  colors: {
    background: string;
    surface: string;
    surfaceHover: string;
    text: string;
    textSecondary: string;
    textTertiary: string;
    accent: string;
    accentHover: string;
    border: string;
    borderLight: string;
    success: string;
    warning: string;
    error: string;
    glass: string;
    glassHover: string;
  };
  typography: {
    fontFamily: string;
    fontSize: {
      xs: string;
      sm: string;
      base: string;
      lg: string;
      xl: string;
      '2xl': string;
      '3xl': string;
      '4xl': string;
      '5xl': string;
      '6xl': string;
    };
    fontWeight: {
      light: number;
      normal: number;
      medium: number;
      semibold: number;
      bold: number;
    };
    lineHeight: {
      tight: number;
      normal: number;
      relaxed: number;
    };
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
  };
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
    '2xl': string;
    full: string;
  };
  shadows: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
    '2xl': string;
  };
  animations: {
    duration: {
      fast: number;
      normal: number;
      slow: number;
    };
    easing: {
      ease: string;
      easeIn: string;
      easeOut: string;
      easeInOut: string;
    };
  };
}

interface ThemeContextType {
  theme: Theme;
  themeName: ThemeName;
  setTheme: (name: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>(() => {
    const saved = localStorage.getItem('theme') as ThemeName;
    return saved || 'classic';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    // Default to classic, will be updated in useEffect
    return {} as Theme;
  });

  useEffect(() => {
    const loadTheme = async () => {
      const { appleTheme } = await import('./apple/appleTheme');
      
      const themes: Record<ThemeName, Theme> = {
        classic: appleTheme, // Will implement classic separately
        apple: appleTheme,
        dark: appleTheme, // Will implement dark separately
        developer: appleTheme, // Will implement developer separately
      };
      
      setTheme(themes[themeName]);
    };
    
    loadTheme();
  }, [themeName]);

  const handleSetTheme = (name: ThemeName) => {
    setThemeName(name);
    localStorage.setItem('theme', name);
  };

  return (
    <ThemeContext.Provider value={{ theme, themeName, setTheme: handleSetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
