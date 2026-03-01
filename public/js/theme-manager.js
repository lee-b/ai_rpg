/**
 * Theme Manager - Handles UI theme switching and persistence
 * 
 * Available themes:
 * - light (default): Purple/blue gradient
 * - dark-medieval: Warm browns, parchment, gold accents
 * - dark-scifi: Black backgrounds, cyan, neon accents
 */

class ThemeManager {
    constructor() {
        this.storageKey = 'airpg:theme';
        this.defaultTheme = 'light';
        this.currentTheme = null;
        this.init();
    }

    /**
     * Initialize theme on page load
     */
    init() {
        // Apply saved theme or default
        const savedTheme = this.getSavedTheme();
        this.applyTheme(savedTheme);
        
        // Listen for theme change events from settings
        this.bindEvents();
    }

    /**
     * Bind event listeners for theme changes
     */
    bindEvents() {
        // Listen for custom event from settings
        document.addEventListener('airpg:theme-change', (event) => {
            const theme = event.detail?.theme;
            if (theme) {
                this.setTheme(theme);
            }
        });

        // Also listen for localStorage changes (for cross-tab sync)
        window.addEventListener('storage', (event) => {
            if (event.key === this.storageKey) {
                const theme = event.newValue || this.defaultTheme;
                this.applyTheme(theme, false);
            }
        });
    }

    /**
     * Get saved theme from localStorage
     * @returns {string} Theme name
     */
    getSavedTheme() {
        try {
            const saved = window.localStorage.getItem(this.storageKey);
            return saved || this.defaultTheme;
        } catch (e) {
            console.warn('ThemeManager: Failed to read theme from localStorage:', e.message);
            return this.defaultTheme;
        }
    }

    /**
     * Save theme to localStorage
     * @param {string} theme - Theme name
     */
    saveTheme(theme) {
        try {
            window.localStorage.setItem(this.storageKey, theme);
        } catch (e) {
            console.warn('ThemeManager: Failed to save theme to localStorage:', e.message);
        }
    }

    /**
     * Apply theme to the document
     * @param {string} theme - Theme name
     * @param {boolean} save - Whether to save to localStorage (default: true)
     */
    applyTheme(theme, save = true) {
        const validThemes = ['light', 'dark-medieval', 'dark-scifi'];
        
        // Validate theme
        if (!validThemes.includes(theme)) {
            console.warn(`ThemeManager: Unknown theme "${theme}", using default.`);
            theme = this.defaultTheme;
        }

        // Don't reapply if already applied
        if (this.currentTheme === theme) {
            return;
        }

        this.currentTheme = theme;
        
        // Apply to html element
        const html = document.documentElement;
        
        if (theme === 'light') {
            // Remove data-theme attribute for light (default)
            html.removeAttribute('data-theme');
        } else {
            html.setAttribute('data-theme', theme);
        }

        if (save) {
            this.saveTheme(theme);
        }

        // Dispatch event for other components to react
        document.dispatchEvent(new CustomEvent('airpg:theme-applied', { 
            detail: { theme } 
        }));
    }

    /**
     * Set theme and persist to localStorage
     * @param {string} theme - Theme name
     */
    setTheme(theme) {
        this.applyTheme(theme, true);
    }

    /**
     * Get current theme
     * @returns {string} Current theme name
     */
    getTheme() {
        return this.currentTheme || this.getSavedTheme();
    }

    /**
     * Get available themes
     * @returns {Array} Array of theme objects with id and label
     */
    getAvailableThemes() {
        return [
            { id: 'light', label: 'Light (Default)' },
            { id: 'dark-medieval', label: 'Dark Medieval' },
            { id: 'dark-scifi', label: 'Dark Sci-Fi' }
        ];
    }

    /**
     * Reset to default theme
     */
    reset() {
        this.setTheme(this.defaultTheme);
    }
}

// Export for global use
window.ThemeManager = ThemeManager;

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    window.themeManager = new ThemeManager();
});
