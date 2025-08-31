class SettingsUI {
    constructor(settingsManager) {
        this.settingsManager = settingsManager;
        this.isVisible = false;
        this.activeTab = 'controls';
        
        this.createSettingsInterface();
        this.setupEventListeners();
        
        console.log('SettingsUI initialized');
    }
    
    createSettingsInterface() {
        // Create main settings container
        const settingsContainer = document.createElement('div');
        settingsContainer.id = 'settingsMenu';
        settingsContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 2000;
            font-family: Arial, sans-serif;
        `;
        
        // Create settings panel
        const settingsPanel = document.createElement('div');
        settingsPanel.style.cssText = `
            background: linear-gradient(135deg, #2c3e50, #34495e);
            border: 2px solid #3498db;
            border-radius: 15px;
            width: 800px;
            max-width: 90vw;
            max-height: 90vh;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
        `;
        
        // Header
        const header = document.createElement('div');
        header.style.cssText = `
            background: linear-gradient(135deg, #3498db, #2980b9);
            padding: 20px;
            text-align: center;
            color: white;
            font-size: 24px;
            font-weight: bold;
            position: relative;
        `;
        header.innerHTML = `
            <span>Game Settings</span>
            <button id="closeSettings" style="
                position: absolute;
                right: 20px;
                top: 50%;
                transform: translateY(-50%);
                background: rgba(255, 255, 255, 0.2);
                border: none;
                color: white;
                font-size: 20px;
                width: 30px;
                height: 30px;
                border-radius: 50%;
                cursor: pointer;
                transition: background 0.3s;
            " onmouseover="this.style.background='rgba(255,255,255,0.3)'" 
               onmouseout="this.style.background='rgba(255,255,255,0.2)'">×</button>
        `;
        
        // Tab navigation
        const tabContainer = document.createElement('div');
        tabContainer.style.cssText = `
            display: flex;
            background: #34495e;
            border-bottom: 2px solid #3498db;
        `;
        
        // Create tabs
        const categories = this.settingsManager.getSettingsCategories();
        Object.keys(categories).forEach(categoryKey => {
            const tab = document.createElement('button');
            tab.className = 'settings-tab';
            tab.dataset.category = categoryKey;
            tab.textContent = categories[categoryKey].title;
            tab.style.cssText = `
                flex: 1;
                padding: 15px;
                background: ${categoryKey === this.activeTab ? '#3498db' : 'transparent'};
                border: none;
                color: white;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.3s;
                position: relative;
            `;
            
            // Add active indicator
            if (categoryKey === this.activeTab) {
                tab.style.borderBottom = '3px solid #e74c3c';
                tab.style.fontWeight = 'bold';
            }
            
            tab.addEventListener('click', () => this.switchTab(categoryKey));
            tab.addEventListener('mouseenter', function() {
                if (this.dataset.category !== tab.activeTab) {
                    this.style.background = 'rgba(52, 152, 219, 0.3)';
                }
            });
            tab.addEventListener('mouseleave', function() {
                if (this.dataset.category !== tab.activeTab) {
                    this.style.background = 'transparent';
                }
            });
            
            tabContainer.appendChild(tab);
        });
        
        // Content area
        const contentContainer = document.createElement('div');
        contentContainer.id = 'settingsContent';
        contentContainer.style.cssText = `
            padding: 20px;
            height: 400px;
            overflow-y: auto;
            color: white;
        `;
        
        // Footer with buttons
        const footer = document.createElement('div');
        footer.style.cssText = `
            background: #2c3e50;
            padding: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-top: 1px solid #34495e;
        `;
        
        footer.innerHTML = `
            <div>
                <button id="resetSettings" class="settings-button secondary">Reset to Defaults</button>
                <button id="exportSettings" class="settings-button secondary">Export Settings</button>
                <button id="importSettings" class="settings-button secondary">Import Settings</button>
            </div>
            <div>
                <button id="cancelSettings" class="settings-button secondary">Cancel</button>
                <button id="applySettings" class="settings-button primary">Apply & Save</button>
            </div>
        `;
        
        // Assemble the panel
        settingsPanel.appendChild(header);
        settingsPanel.appendChild(tabContainer);
        settingsPanel.appendChild(contentContainer);
        settingsPanel.appendChild(footer);
        settingsContainer.appendChild(settingsPanel);
        
        // Add to document
        document.body.appendChild(settingsContainer);
        
        // Add CSS for buttons
        this.addButtonStyles();
        
        // Load initial content
        this.loadTabContent(this.activeTab);
    }
    
    addButtonStyles() {
        if (document.getElementById('settingsButtonStyles')) return;
        
        const style = document.createElement('style');
        style.id = 'settingsButtonStyles';
        style.textContent = `
            .settings-button {
                padding: 10px 20px;
                margin: 0 5px;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
                transition: all 0.3s;
            }
            
            .settings-button.primary {
                background: #3498db;
                color: white;
            }
            
            .settings-button.primary:hover {
                background: #2980b9;
                transform: translateY(-1px);
            }
            
            .settings-button.secondary {
                background: #7f8c8d;
                color: white;
            }
            
            .settings-button.secondary:hover {
                background: #95a5a6;
                transform: translateY(-1px);
            }
            
            .setting-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 15px 0;
                border-bottom: 1px solid #34495e;
            }
            
            .setting-item:last-child {
                border-bottom: none;
            }
            
            .setting-label {
                font-size: 16px;
                font-weight: 500;
            }
            
            .setting-control {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .setting-control input[type="range"] {
                width: 200px;
                height: 6px;
                background: #34495e;
                border-radius: 3px;
                outline: none;
                -webkit-appearance: none;
            }
            
            .setting-control input[type="range"]::-webkit-slider-thumb {
                -webkit-appearance: none;
                width: 20px;
                height: 20px;
                background: #3498db;
                border-radius: 50%;
                cursor: pointer;
            }
            
            .setting-control input[type="checkbox"] {
                width: 20px;
                height: 20px;
                cursor: pointer;
            }
            
            .setting-control select {
                background: #34495e;
                color: white;
                border: 1px solid #3498db;
                border-radius: 5px;
                padding: 5px 10px;
                cursor: pointer;
            }
            
            .setting-control input[type="color"] {
                width: 40px;
                height: 30px;
                border: none;
                border-radius: 5px;
                cursor: pointer;
            }
            
            .setting-value {
                min-width: 60px;
                text-align: center;
                font-weight: bold;
                color: #3498db;
            }
            
            #settingsContent::-webkit-scrollbar {
                width: 8px;
            }
            
            #settingsContent::-webkit-scrollbar-track {
                background: #2c3e50;
            }
            
            #settingsContent::-webkit-scrollbar-thumb {
                background: #3498db;
                border-radius: 4px;
            }
            
            #settingsContent::-webkit-scrollbar-thumb:hover {
                background: #2980b9;
            }
        `;
        document.head.appendChild(style);
    }
    
    setupEventListeners() {
        // Close button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'closeSettings' || e.target.id === 'cancelSettings') {
                this.hide();
            }
            
            if (e.target.id === 'applySettings') {
                this.applySettings();
            }
            
            if (e.target.id === 'resetSettings') {
                this.resetSettings();
            }
            
            if (e.target.id === 'exportSettings') {
                this.exportSettings();
            }
            
            if (e.target.id === 'importSettings') {
                this.importSettings();
            }
        });
        
        // Enhanced keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!this.isVisible) return;
            
            if (e.key === 'Escape') {
                e.preventDefault();
                this.hide();
            }
            
            if (e.key === 'Tab') {
                e.preventDefault();
                this.switchToNextTab();
            }
            
            // Arrow key navigation between tabs
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                if (e.key === 'ArrowLeft') {
                    this.switchToPreviousTab();
                } else {
                    this.switchToNextTab();
                }
            }
        });
    }
    
    switchToNextTab() {
        const categories = this.settingsManager.getSettingsCategories();
        const categoryKeys = Object.keys(categories);
        const currentIndex = categoryKeys.indexOf(this.activeTab);
        const nextIndex = (currentIndex + 1) % categoryKeys.length;
        this.switchTab(categoryKeys[nextIndex]);
    }
    
    switchToPreviousTab() {
        const categories = this.settingsManager.getSettingsCategories();
        const categoryKeys = Object.keys(categories);
        const currentIndex = categoryKeys.indexOf(this.activeTab);
        const previousIndex = currentIndex === 0 ? categoryKeys.length - 1 : currentIndex - 1;
        this.switchTab(categoryKeys[previousIndex]);
    }
    
    switchTab(categoryKey) {
        this.activeTab = categoryKey;
        
        // Update tab buttons with enhanced visual feedback
        document.querySelectorAll('.settings-tab').forEach(tab => {
            const isActive = tab.dataset.category === categoryKey;
            tab.style.background = isActive ? '#3498db' : 'transparent';
            tab.style.borderBottom = isActive ? '3px solid #e74c3c' : 'none';
            tab.style.fontWeight = isActive ? 'bold' : 'normal';
            tab.style.transform = isActive ? 'translateY(-1px)' : 'translateY(0)';
        });
        
        // Load content for new tab
        this.loadTabContent(categoryKey);
        
        // Play UI sound if available
        if (window.game && window.game.audioManager) {
            window.game.audioManager.playUISound('click');
        }
    }
    
    loadTabContent(categoryKey) {
        const contentContainer = document.getElementById('settingsContent');
        const categories = this.settingsManager.getSettingsCategories();
        const category = categories[categoryKey];
        
        contentContainer.innerHTML = '';
        
        Object.keys(category.settings).forEach(settingKey => {
            const setting = category.settings[settingKey];
            const currentValue = this.settingsManager.get(settingKey);
            
            const settingItem = document.createElement('div');
            settingItem.className = 'setting-item';
            
            const label = document.createElement('div');
            label.className = 'setting-label';
            label.textContent = setting.label;
            
            const control = document.createElement('div');
            control.className = 'setting-control';
            
            let controlElement;
            
            switch (setting.type) {
                case 'range':
                    controlElement = document.createElement('input');
                    controlElement.type = 'range';
                    controlElement.min = setting.min;
                    controlElement.max = setting.max;
                    controlElement.step = setting.step;
                    controlElement.value = currentValue;
                    
                    const valueDisplay = document.createElement('span');
                    valueDisplay.className = 'setting-value';
                    valueDisplay.textContent = currentValue;
                    
                    controlElement.addEventListener('input', (e) => {
                        valueDisplay.textContent = e.target.value;
                        this.settingsManager.set(settingKey, parseFloat(e.target.value));
                    });
                    
                    control.appendChild(controlElement);
                    control.appendChild(valueDisplay);
                    break;
                    
                case 'checkbox':
                    controlElement = document.createElement('input');
                    controlElement.type = 'checkbox';
                    controlElement.checked = currentValue;
                    
                    controlElement.addEventListener('change', (e) => {
                        this.settingsManager.set(settingKey, e.target.checked);
                    });
                    
                    control.appendChild(controlElement);
                    break;
                    
                case 'select':
                    controlElement = document.createElement('select');
                    setting.options.forEach(option => {
                        const optionElement = document.createElement('option');
                        optionElement.value = option;
                        optionElement.textContent = option.charAt(0).toUpperCase() + option.slice(1);
                        optionElement.selected = option === currentValue;
                        controlElement.appendChild(optionElement);
                    });
                    
                    controlElement.addEventListener('change', (e) => {
                        this.settingsManager.set(settingKey, e.target.value);
                    });
                    
                    control.appendChild(controlElement);
                    break;
                    
                case 'color':
                    controlElement = document.createElement('input');
                    controlElement.type = 'color';
                    controlElement.value = currentValue;
                    
                    controlElement.addEventListener('change', (e) => {
                        this.settingsManager.set(settingKey, e.target.value);
                    });
                    
                    control.appendChild(controlElement);
                    break;
            }
            
            settingItem.appendChild(label);
            settingItem.appendChild(control);
            contentContainer.appendChild(settingItem);
        });
    }
    
    show() {
        const settingsMenu = document.getElementById('settingsMenu');
        settingsMenu.style.display = 'flex';
        this.isVisible = true;
        
        // Refresh current tab content
        this.loadTabContent(this.activeTab);
        
        // Pause game if it's running
        if (window.game && window.game.gameState === 'PLAYING') {
            window.game.gameState = 'PAUSED';
        }
    }
    
    hide() {
        const settingsMenu = document.getElementById('settingsMenu');
        settingsMenu.style.display = 'none';
        this.isVisible = false;
        
        // Resume game if it was paused
        if (window.game && window.game.gameState === 'PAUSED') {
            window.game.gameState = 'PLAYING';
        }
    }
    
    applySettings() {
        this.settingsManager.applyAllSettings();
        this.hide();
        
        // Show confirmation message
        this.showMessage('Settings applied successfully!', 'success');
    }
    
    resetSettings() {
        if (confirm('Are you sure you want to reset all settings to defaults? This action cannot be undone.')) {
            this.settingsManager.resetToDefaults();
            this.loadTabContent(this.activeTab);
            this.showMessage('Settings reset to defaults', 'info');
        }
    }
    
    exportSettings() {
        const settingsJson = this.settingsManager.exportSettings();
        const blob = new Blob([settingsJson], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'maze_escape_settings.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage('Settings exported successfully!', 'success');
    }
    
    importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const success = this.settingsManager.importSettings(e.target.result);
                        if (success) {
                            this.loadTabContent(this.activeTab);
                            this.showMessage('Settings imported successfully!', 'success');
                        } else {
                            this.showMessage('Failed to import settings. Please check the file format.', 'error');
                        }
                    } catch (error) {
                        this.showMessage('Invalid settings file.', 'error');
                    }
                };
                reader.readAsText(file);
            }
        });
        
        input.click();
    }
    
    showMessage(text, type = 'info') {
        // Remove existing message
        const existingMessage = document.getElementById('settingsMessage');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const message = document.createElement('div');
        message.id = 'settingsMessage';
        message.textContent = text;
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 3000;
            animation: slideIn 0.3s ease;
            ${type === 'success' ? 'background: #27ae60;' : 
              type === 'error' ? 'background: #e74c3c;' : 
              'background: #3498db;'}
        `;
        
        // Add slide animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(message);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (message.parentNode) {
                message.remove();
            }
        }, 3000);
    }
}