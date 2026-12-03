import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

const colors = {
    orange: { primary: '#FF7043', dark: '#E64A19' },
    blue: { primary: '#0077F6', dark: '#0059B3' },
    green: { primary: '#10B981', dark: '#059669' },
    purple: { primary: '#8B5CF6', dark: '#7C3AED' },
    pink: { primary: '#EC4899', dark: '#DB2777' },
    black: { primary: '#1A1A1A', dark: '#000000' }
};

const cardStyles = {
    rounded: { sm: '8px', md: '12px', lg: '18px' },
    smooth: { sm: '12px', md: '18px', lg: '28px' },
    sharp: { sm: '3px', md: '6px', lg: '10px' }
};

export const ThemeProvider = ({ children }) => {
    // Check local storage for saved theme, or use system preference
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const savedTheme = localStorage.getItem('theme');
        return savedTheme ? savedTheme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    const [themeColor, setThemeColor] = useState(() => {
        return localStorage.getItem('themeColor') || 'blue';
    });

    const [cardStyle, setCardStyle] = useState(() => {
        return localStorage.getItem('cardStyle') || 'rounded';
    });

    useEffect(() => {
        // Apply theme to document body
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('theme', 'light');
        }
    }, [isDarkMode]);

    useEffect(() => {
        const selectedColor = colors[themeColor] || colors.blue;
        document.documentElement.style.setProperty('--primary', selectedColor.primary);
        document.documentElement.style.setProperty('--primary-dark', selectedColor.dark);
        localStorage.setItem('themeColor', themeColor);
    }, [themeColor]);

    useEffect(() => {
        const selectedStyle = cardStyles[cardStyle] || cardStyles.rounded;
        document.documentElement.style.setProperty('--radius-sm', selectedStyle.sm);
        document.documentElement.style.setProperty('--radius-md', selectedStyle.md);
        document.documentElement.style.setProperty('--radius-lg', selectedStyle.lg);
        localStorage.setItem('cardStyle', cardStyle);
    }, [cardStyle]);

    const toggleTheme = () => {
        setIsDarkMode(prev => !prev);
    };

    return (
        <ThemeContext.Provider value={{ 
            isDarkMode, 
            toggleTheme, 
            themeColor, 
            setThemeColor, 
            cardStyle, 
            setCardStyle 
        }}>
            {children}
        </ThemeContext.Provider>
    );
};

