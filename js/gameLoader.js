// Simple game loader to fix loading issues
console.log('Game Loader starting...');

// Function to safely hide loading screen
function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        loadingScreen.style.display = 'none';
        console.log('Loading screen hidden by gameLoader');
    }
}

// Function to update loading status
function updateLoadingStatus(message) {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        const loadingText = loadingScreen.querySelector('p');
        if (loadingText) {
            loadingText.textContent = message;
        }
    }
    console.log('Loading status:', message);
}

// Check if everything is loaded and ready
function checkGameReady() {
    console.log('Checking game readiness...');
    
    // Check if Three.js is loaded
    if (typeof THREE === 'undefined') {
        updateLoadingStatus('Loading Three.js...');
        setTimeout(checkGameReady, 100);
        return;
    }
    
    // Check if all game classes are loaded
    if (typeof GameManager === 'undefined' || 
        typeof MazeGenerator === 'undefined' || 
        typeof Player === 'undefined' || 
        typeof ItemSystem === 'undefined' || 
        typeof AudioManager === 'undefined' ||
        typeof SettingsManager === 'undefined' ||
        typeof SettingsUI === 'undefined') {
        updateLoadingStatus('Loading game components...');
        setTimeout(checkGameReady, 100);
        return;
    }
    
    updateLoadingStatus('Starting game...');
    
    // Everything is loaded, initialize the main controller if needed
    setTimeout(() => {
        try {
            // Initialize main controller if not already done
            if (typeof initializeMainController === 'function' && !window.mainController) {
                initializeMainController();
            }
            
            hideLoadingScreen();
            updateLoadingStatus('Game ready!');
            
        } catch (error) {
            console.error('Error starting game:', error);
            updateLoadingStatus('Error loading game - check console');
            
            // Show manual options
            const loadingScreen = document.getElementById('loadingScreen');
            if (loadingScreen) {
                loadingScreen.innerHTML = `
                    <div class="loading-spinner"></div>
                    <p style="color: #ff4444;">Error loading game</p>
                    <button class="menu-button" onclick="location.reload()" style="margin-top: 20px;">Reload Page</button>
                    <button class="menu-button" onclick="hideLoadingScreen()" style="margin-top: 10px;">Continue Anyway</button>
                `;
            }
        }
    }, 500);
}

// Start checking when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(checkGameReady, 1000);
    });
} else {
    setTimeout(checkGameReady, 1000);
}

// Fallback timeout to ensure loading screen doesn't stay forever
setTimeout(() => {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen && loadingScreen.style.display !== 'none') {
        console.warn('Loading timeout reached - forcing loading screen to hide');
        hideLoadingScreen();
    }
}, 15000); // 15 second timeout

// Global menu functions
function startGame() {
    console.log('Starting game...');
    if (window.game) {
        window.game.startGame();
    }
}

function showSettings() {
    console.log('Showing settings...');
    if (window.game && window.game.settingsUI) {
        window.game.settingsUI.show();
    }
}

function showInstructions() {
    console.log('Showing instructions...');
    alert(`Game Controls:

Movement:
• WASD - Move around
• Shift - Run (faster movement)
• Space - Jump
• Mouse - Look around

Interaction:
• E - Interact with objects
• Tab - Toggle inventory
• M - Toggle map (NEW!)
• ESC - Pause game

UI Navigation:
• Enter/Space - Continue in menus
• N - Next level (in completion screen)
• R - Restart level (in game over screen)
• ESC - Back to main menu

Objective:
• Find keys to unlock doors
• Collect items to help you escape
• Navigate through the maze to reach the exit
• Avoid obstacles and solve puzzles

Tip: Use the minimap in the top-right corner to track your progress!
Press M to toggle the map on/off during gameplay.`);
}

function resumeGame() {
    console.log('Resuming game...');
    if (window.game) {
        window.game.resumeGame();
    }
}

function restartLevel() {
    console.log('Restarting level...');
    if (window.game) {
        window.game.restartLevel();
    }
}

function backToMainMenu() {
    console.log('Back to main menu...');
    if (window.game) {
        window.game.showMainMenu();
    }
}

function nextLevel() {
    console.log('Next level...');
    if (window.game) {
        window.game.nextLevel();
    }
}

console.log('Game Loader initialized');
console.log('Global menu functions added');