class SettingsManager {
    constructor() {
        this.storageKey = 'maze_escape_settings';
        
        // Default settings
        this.defaultSettings = {
            // Mouse and controls
            mouseSensitivity: 0.002,
            invertMouseY: false,
            walkSpeed: 3.0,
            runSpeed: 5.0,
            jumpHeight: 5.0,
            
            // Audio settings
            masterVolume: 0.8,
            musicVolume: 0.7,
            sfxVolume: 0.8,
            muteAudio: false,
            
            // Graphics settings
            graphicsQuality: 'medium', // low, medium, high, ultra
            shadowQuality: 'medium',
            renderDistance: 50,
            fov: 75,
            vsync: true,
            
            // Gameplay settings
            showFPS: false,
            showMinimap: true,
            autoSave: true,
            difficulty: 'normal', // easy, normal, hard
            
            // Interface settings
            hudScale: 1.0,
            crosshairVisible: true,
            crosshairColor: '#ffffff',
            subtitles: true,
            
            // Accessibility
            colorBlindMode: 'none', // none, protanopia, deuteranopia, tritanopia
            highContrast: false,
            reducedMotion: false,
            fontSize: 'medium' // small, medium, large
        };
        
        // Current settings (loaded from storage or defaults)
        this.settings = { ...this.defaultSettings };
        
        // Load saved settings
        this.loadSettings();
        
        console.log('SettingsManager initialized');
    }
    
    // Load settings from localStorage
    loadSettings() {
        try {
            const savedSettings = localStorage.getItem(this.storageKey);
            if (savedSettings) {
                const parsed = JSON.parse(savedSettings);
                // Merge with defaults to ensure all properties exist
                this.settings = { ...this.defaultSettings, ...parsed };
                console.log('Settings loaded from storage');
            }
        } catch (error) {
            console.error('Error loading settings:', error);
            this.settings = { ...this.defaultSettings };
        }
    }
    
    // Save settings to localStorage
    saveSettings() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.settings));
            console.log('Settings saved to storage');
            return true;
        } catch (error) {
            console.error('Error saving settings:', error);
            return false;
        }
    }
    
    // Get a specific setting value
    get(key) {
        return this.settings[key];
    }
    
    // Set a specific setting value
    set(key, value) {
        if (this.settings.hasOwnProperty(key)) {
            this.settings[key] = value;
            this.saveSettings();
            this.applySettingChange(key, value);
            return true;
        }
        console.warn(`Setting key '${key}' does not exist`);
        return false;
    }
    
    // Apply setting changes immediately
    applySettingChange(key, value) {
        switch (key) {
            case 'mouseSensitivity':
            case 'invertMouseY':
                // Update player controls if player exists
                if (window.game && window.game.player) {
                    window.game.player.updateMouseSettings(this.settings);
                }
                break;
                
            case 'masterVolume':
            case 'musicVolume':
            case 'sfxVolume':
            case 'muteAudio':
                // Update audio manager if it exists
                if (window.game && window.game.audioManager) {
                    window.game.audioManager.updateAudioSettings(this.settings);
                }
                break;
                
            case 'showFPS':
                this.toggleFPSDisplay(value);
                break;
                
            case 'showMinimap':
                this.toggleMinimap(value);
                break;
                
            case 'crosshairVisible':
            case 'crosshairColor':
                this.updateCrosshair();
                break;
                
            case 'hudScale':
                this.updateHUDScale(value);
                break;
                
            case 'fov':
                this.updateCameraFOV(value);
                break;
                
            case 'graphicsQuality':
            case 'shadowQuality':
            case 'renderDistance':
                this.updateGraphicsSettings();
                break;
        }
    }
    
    // Apply all settings at once (useful for initialization)
    applyAllSettings() {
        Object.keys(this.settings).forEach(key => {
            this.applySettingChange(key, this.settings[key]);
        });
    }
    
    // Reset settings to defaults
    resetToDefaults() {
        this.settings = { ...this.defaultSettings };
        this.saveSettings();
        this.applyAllSettings();
        console.log('Settings reset to defaults');
    }
    
    // Graphics settings application
    updateGraphicsSettings() {
        if (!window.game || !window.game.renderer) return;
        
        const renderer = window.game.renderer;
        const quality = this.settings.graphicsQuality;
        
        // Update render distance (fog)
        if (window.game.scene && window.game.scene.fog) {
            window.game.scene.fog.far = this.settings.renderDistance;
        }
        
        // Update shadow quality
        switch (this.settings.shadowQuality) {
            case 'low':
                renderer.shadowMap.enabled = false;
                break;
            case 'medium':
                renderer.shadowMap.enabled = true;
                renderer.shadowMap.type = THREE.BasicShadowMap;
                break;
            case 'high':
                renderer.shadowMap.enabled = true;
                renderer.shadowMap.type = THREE.PCFShadowMap;
                break;
            case 'ultra':
                renderer.shadowMap.enabled = true;
                renderer.shadowMap.type = THREE.PCFSoftShadowMap;
                break;
        }
        
        // Update overall graphics quality
        switch (quality) {
            case 'low':
                renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
                break;
            case 'medium':
                renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
                break;
            case 'high':
            case 'ultra':
                renderer.setPixelRatio(window.devicePixelRatio);
                break;
        }
    }
    
    // Update camera FOV
    updateCameraFOV(fov) {
        if (window.game && window.game.camera) {
            window.game.camera.fov = fov;
            window.game.camera.updateProjectionMatrix();
        }
    }
    
    // Toggle FPS display
    toggleFPSDisplay(show) {
        // Update the performance monitor visibility
        if (window.performanceMonitor) {
            window.performanceMonitor.setVisibility(show);
        }
        
        // Fallback for direct element control
        const fpsDisplay = document.getElementById('fpsDisplay');
        if (fpsDisplay) {
            fpsDisplay.style.display = show ? 'block' : 'none';
        }
        
        console.log(`FPS display ${show ? 'enabled' : 'disabled'}`);
    }
    
    // Toggle minimap
    toggleMinimap(show) {
        const minimap = document.getElementById('minimap');
        if (minimap) {
            minimap.style.display = show ? 'block' : 'none';
        }
    }
    
    // Update crosshair
    updateCrosshair() {
        let crosshair = document.getElementById('crosshair');
        
        if (this.settings.crosshairVisible) {
            if (!crosshair) {
                crosshair = document.createElement('div');
                crosshair.id = 'crosshair';
                document.body.appendChild(crosshair);
            }
            
            crosshair.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                width: 20px;
                height: 20px;
                margin: -10px 0 0 -10px;
                border: 2px solid ${this.settings.crosshairColor};
                border-radius: 50%;
                pointer-events: none;
                z-index: 1000;
                opacity: 0.7;
            `;
        } else if (crosshair) {
            crosshair.remove();
        }
    }
    
    // Update HUD scale
    updateHUDScale(scale) {
        const hud = document.getElementById('hud');
        if (hud) {
            hud.style.transform = `scale(${scale})`;
            hud.style.transformOrigin = 'top left';
        }
    }
    
    // Get settings categories for UI
    getSettingsCategories() {
        return {
            controls: {
                title: 'Controls',
                settings: {
                    mouseSensitivity: { type: 'range', min: 0.0001, max: 0.01, step: 0.0001, label: 'Mouse Sensitivity' },
                    invertMouseY: { type: 'checkbox', label: 'Invert Mouse Y-Axis' },
                    walkSpeed: { type: 'range', min: 1, max: 6, step: 0.1, label: 'Walk Speed' },
                    runSpeed: { type: 'range', min: 3, max: 10, step: 0.1, label: 'Run Speed' },
                    jumpHeight: { type: 'range', min: 2, max: 8, step: 0.1, label: 'Jump Height' }
                }
            },
            audio: {
                title: 'Audio',
                settings: {
                    masterVolume: { type: 'range', min: 0, max: 1, step: 0.1, label: 'Master Volume' },
                    musicVolume: { type: 'range', min: 0, max: 1, step: 0.1, label: 'Music Volume' },
                    sfxVolume: { type: 'range', min: 0, max: 1, step: 0.1, label: 'Sound Effects Volume' },
                    muteAudio: { type: 'checkbox', label: 'Mute All Audio' }
                }
            },
            graphics: {
                title: 'Graphics',
                settings: {
                    graphicsQuality: { type: 'select', options: ['low', 'medium', 'high', 'ultra'], label: 'Graphics Quality' },
                    shadowQuality: { type: 'select', options: ['low', 'medium', 'high', 'ultra'], label: 'Shadow Quality' },
                    renderDistance: { type: 'range', min: 20, max: 100, step: 5, label: 'Render Distance' },
                    fov: { type: 'range', min: 60, max: 120, step: 5, label: 'Field of View' }
                }
            },
            gameplay: {
                title: 'Gameplay',
                settings: {
                    difficulty: { type: 'select', options: ['easy', 'normal', 'hard'], label: 'Difficulty' },
                    autoSave: { type: 'checkbox', label: 'Auto Save' },
                    showFPS: { type: 'checkbox', label: 'Show FPS Counter' },
                    showMinimap: { type: 'checkbox', label: 'Show Minimap' }
                }
            },
            interface: {
                title: 'Interface',
                settings: {
                    hudScale: { type: 'range', min: 0.5, max: 2, step: 0.1, label: 'HUD Scale' },
                    crosshairVisible: { type: 'checkbox', label: 'Show Crosshair' },
                    crosshairColor: { type: 'color', label: 'Crosshair Color' },
                    fontSize: { type: 'select', options: ['small', 'medium', 'large'], label: 'Font Size' }
                }
            }
        };
    }
    
    // Export settings as JSON
    exportSettings() {
        return JSON.stringify(this.settings, null, 2);
    }
    
    // Import settings from JSON
    importSettings(jsonString) {
        try {
            const importedSettings = JSON.parse(jsonString);
            // Validate and merge with defaults
            this.settings = { ...this.defaultSettings, ...importedSettings };
            this.saveSettings();
            this.applyAllSettings();
            console.log('Settings imported successfully');
            return true;
        } catch (error) {
            console.error('Error importing settings:', error);
            return false;
        }
    }
}