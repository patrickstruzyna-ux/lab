// Main game initialization and coordination
class Main {
    constructor() {
        this.gameManager = null;
        this.isInitialized = false;
        
        // Bind event handlers
        this.handleUserInteraction = this.handleUserInteraction.bind(this);
        this.setupUserInteractionListeners();
        
        console.log('Main game controller initialized');
    }
    
    setupUserInteractionListeners() {
        // Setup listeners for user interaction to enable audio
        document.addEventListener('click', this.handleUserInteraction);
        document.addEventListener('keydown', this.handleUserInteraction);
    }
    
    handleUserInteraction() {
        if (!this.isInitialized) {
            this.initializeGame();
            this.isInitialized = true;
            
            // Remove listeners after first interaction
            document.removeEventListener('click', this.handleUserInteraction);
            document.removeEventListener('keydown', this.handleUserInteraction);
        }
    }
    
    initializeGame() {
        console.log('Initializing game with user interaction...');
        
        // Check if game already exists
        if (window.game) {
            console.log('Game already initialized');
            return;
        }
        
        // Initialize game manager
        this.gameManager = new GameManager();
        
        // Expose game instance globally for menu functions
        window.game = this.gameManager;
        
        // Start background music
        if (this.gameManager.audioManager) {
            this.gameManager.audioManager.playBackgroundMusic();
        }
        
        // Setup minimap
        this.setupMinimap();
        
        console.log('Game initialization complete');
    }
    
    setupMinimap() {
        const minimapCanvas = document.getElementById('minimap');
        if (!minimapCanvas) return;
        
        this.minimapCtx = minimapCanvas.getContext('2d');
        minimapCanvas.width = 200;
        minimapCanvas.height = 200;
        
        // Start minimap update loop
        this.updateMinimap();
    }
    
    updateMinimap() {
        if (!this.minimapCtx || !this.gameManager) {
            requestAnimationFrame(() => this.updateMinimap());
            return;
        }
        
        const ctx = this.minimapCtx;
        const canvas = ctx.canvas;
        
        // Clear minimap with dark background
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw maze if available
        if (this.gameManager.mazeGenerator && this.gameManager.mazeGenerator.cells) {
            this.drawEnhancedMaze(ctx, canvas);
        }
        
        // Draw player position and direction
        if (this.gameManager.player) {
            this.drawEnhancedPlayer(ctx, canvas);
        }
        
        // Draw enemies
        if (this.gameManager.enemySystem) {
            this.drawEnemies(ctx, canvas);
        }
        
        // Draw items
        if (this.gameManager.itemSystem) {
            this.drawItems(ctx, canvas);
        }
        
        // Draw exploration percentage
        this.drawExplorationStats(ctx, canvas);
        
        requestAnimationFrame(() => this.updateMinimap());
    }
    
    drawEnhancedMaze(ctx, canvas) {
        const maze = this.gameManager.mazeGenerator;
        const player = this.gameManager.player;
        const cellSize = Math.min(canvas.width / maze.width, canvas.height / maze.height);
        
        // Draw base maze with fog of war
        for (let x = 0; x < maze.width; x++) {
            for (let z = 0; z < maze.height; z++) {
                const isExplored = player.isAreaExplored(x, z);
                
                if (isExplored) {
                    if (maze.cells[x][z] === 1) { // Wall
                        ctx.fillStyle = '#8b7355'; // Stone wall color
                    } else { // Empty space
                        ctx.fillStyle = '#2a4d3a'; // Dark green for explored areas
                    }
                } else {
                    // Fog of war - unexplored areas
                    ctx.fillStyle = '#0a0a0a';
                }
                
                ctx.fillRect(
                    x * cellSize,
                    z * cellSize,
                    cellSize,
                    cellSize
                );
                
                // Add subtle border for explored areas
                if (isExplored && maze.cells[x][z] === 0) {
                    ctx.strokeStyle = '#3a5d4a';
                    ctx.lineWidth = 0.5;
                    ctx.strokeRect(
                        x * cellSize,
                        z * cellSize,
                        cellSize,
                        cellSize
                    );
                }
            }
        }
        
        // Draw exit only if explored
        const exit = maze.getExitPosition();
        if (player.isAreaExplored(exit.x, exit.z)) {
            ctx.fillStyle = '#32cd32'; // Bright green for exit
            ctx.fillRect(
                (exit.x - 0.5) * cellSize,
                (exit.z - 0.5) * cellSize,
                cellSize,
                cellSize
            );
            
            // Add pulsing effect to exit
            const pulseAlpha = 0.5 + 0.5 * Math.sin(Date.now() * 0.005);
            ctx.fillStyle = `rgba(50, 255, 50, ${pulseAlpha})`;
            ctx.fillRect(
                (exit.x - 0.3) * cellSize,
                (exit.z - 0.3) * cellSize,
                cellSize * 0.6,
                cellSize * 0.6
            );
        }
    }
    
    drawEnhancedPlayer(ctx, canvas) {
        const player = this.gameManager.player;
        const maze = this.gameManager.mazeGenerator;
        
        if (!maze) return;
        
        const cellSize = Math.min(canvas.width / maze.width, canvas.height / maze.height);
        const playerPos = player.getPosition();
        const playerDirection = player.getDirection();
        
        const centerX = playerPos.x * cellSize;
        const centerZ = playerPos.z * cellSize;
        
        // Draw player vision cone
        ctx.fillStyle = 'rgba(30, 144, 255, 0.1)';
        ctx.beginPath();
        ctx.moveTo(centerX, centerZ);
        
        const visionAngle = Math.PI / 4; // 45 degree vision cone
        const visionDistance = cellSize * 4;
        const playerYaw = Math.atan2(playerDirection.x, playerDirection.z);
        
        ctx.arc(
            centerX, centerZ, visionDistance,
            playerYaw - visionAngle / 2,
            playerYaw + visionAngle / 2
        );
        ctx.closePath();
        ctx.fill();
        
        // Draw player as bright blue circle with rotation indicator
        ctx.fillStyle = '#1e90ff';
        ctx.beginPath();
        ctx.arc(
            centerX,
            centerZ,
            cellSize * 0.3,
            0,
            2 * Math.PI
        );
        ctx.fill();
        
        // Draw player direction arrow
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerZ);
        
        const arrowLength = cellSize * 0.6;
        const arrowEndX = centerX + playerDirection.x * arrowLength;
        const arrowEndZ = centerZ + playerDirection.z * arrowLength;
        
        ctx.lineTo(arrowEndX, arrowEndZ);
        ctx.stroke();
        
        // Draw arrow head
        const arrowHeadSize = cellSize * 0.2;
        const angle = Math.atan2(playerDirection.z, playerDirection.x);
        
        ctx.beginPath();
        ctx.moveTo(arrowEndX, arrowEndZ);
        ctx.lineTo(
            arrowEndX - arrowHeadSize * Math.cos(angle - Math.PI / 6),
            arrowEndZ - arrowHeadSize * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(arrowEndX, arrowEndZ);
        ctx.lineTo(
            arrowEndX - arrowHeadSize * Math.cos(angle + Math.PI / 6),
            arrowEndZ - arrowHeadSize * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
        
        // Add health indicator ring around player
        const healthPercentage = player.getHealth() / 100;
        ctx.strokeStyle = healthPercentage > 0.5 ? '#00ff00' : 
                          healthPercentage > 0.25 ? '#ffff00' : '#ff0000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
            centerX,
            centerZ,
            cellSize * 0.4,
            -Math.PI / 2,
            -Math.PI / 2 + (2 * Math.PI * healthPercentage)
        );
        ctx.stroke();
    }
    
    drawItems(ctx, canvas) {
        const itemSystem = this.gameManager.itemSystem;
        const maze = this.gameManager.mazeGenerator;
        const player = this.gameManager.player;
        
        if (!maze || !itemSystem.spawnedItems) return;
        
        const cellSize = Math.min(canvas.width / maze.width, canvas.height / maze.height);
        
        // Draw items as golden dots (only if area is explored)
        ctx.fillStyle = '#ffd700';
        itemSystem.spawnedItems.forEach(item => {
            if (item.parent && player.isAreaExplored(item.position.x, item.position.z)) {
                ctx.beginPath();
                ctx.arc(
                    item.position.x * cellSize,
                    item.position.z * cellSize,
                    cellSize * 0.2,
                    0,
                    2 * Math.PI
                );
                ctx.fill();
                
                // Add pulsing effect
                const pulseAlpha = 0.3 + 0.7 * Math.sin(Date.now() * 0.01);
                ctx.fillStyle = `rgba(255, 215, 0, ${pulseAlpha})`;
                ctx.beginPath();
                ctx.arc(
                    item.position.x * cellSize,
                    item.position.z * cellSize,
                    cellSize * 0.3,
                    0,
                    2 * Math.PI
                );
                ctx.fill();
                ctx.fillStyle = '#ffd700';
            }
        });
    }
    
    drawEnemies(ctx, canvas) {
        const enemySystem = this.gameManager.enemySystem;
        const maze = this.gameManager.mazeGenerator;
        const player = this.gameManager.player;
        
        if (!maze || !enemySystem) return;
        
        const cellSize = Math.min(canvas.width / maze.width, canvas.height / maze.height);
        
        // Draw enemies as red dots (only if area is explored or nearby)
        enemySystem.getAllEnemies().forEach(enemy => {
            const distanceToPlayer = enemy.position.distanceTo(player.getPosition());
            const isNearby = distanceToPlayer <= 5; // Show enemies within 5 units
            const isExplored = player.isAreaExplored(enemy.position.x, enemy.position.z);
            
            if (isExplored || isNearby) {
                const alpha = isNearby ? 1.0 : 0.6;
                ctx.fillStyle = `rgba(255, 68, 68, ${alpha})`;
                
                ctx.beginPath();
                ctx.arc(
                    enemy.position.x * cellSize,
                    enemy.position.z * cellSize,
                    cellSize * 0.25,
                    0,
                    2 * Math.PI
                );
                ctx.fill();
                
                // Add danger indicator for nearby enemies
                if (isNearby) {
                    ctx.strokeStyle = '#ff0000';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(
                        enemy.position.x * cellSize,
                        enemy.position.z * cellSize,
                        cellSize * 0.4,
                        0,
                        2 * Math.PI
                    );
                    ctx.stroke();
                }
            }
        });
    }
    
    drawExplorationStats(ctx, canvas) {
        const player = this.gameManager.player;
        const maze = this.gameManager.mazeGenerator;
        
        if (!player || !maze) return;
        
        const explorationPercentage = player.getExplorationPercentage(maze.width, maze.height);
        
        // Draw exploration percentage
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`Explored: ${explorationPercentage}%`, canvas.width - 5, 15);
        
        // Draw exploration progress bar
        const barWidth = 60;
        const barHeight = 6;
        const barX = canvas.width - barWidth - 5;
        const barY = 20;
        
        // Background
        ctx.fillStyle = '#333333';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Progress
        ctx.fillStyle = '#4caf50';
        ctx.fillRect(barX, barY, (barWidth * explorationPercentage) / 100, barHeight);
        
        // Border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }
}

// Enhanced UI interactions
function setupUIEnhancements() {
    // Add sound effects to buttons
    const buttons = document.querySelectorAll('.menu-button');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            if (window.game && window.game.audioManager) {
                window.game.audioManager.playUISound('click');
            }
        });
        
        button.addEventListener('click', () => {
            if (window.game && window.game.audioManager) {
                window.game.audioManager.playUISound('click');
            }
        });
    });
    
    // Add keyboard shortcuts info
    const instructions = document.getElementById('instructions');
    if (instructions) {
        instructions.innerHTML = `
            <strong>Controls:</strong><br>
            WASD - Move<br>
            Shift - Run<br>
            Space - Jump<br>
            Mouse - Look around<br>
            E - Interact<br>
            Tab - Inventory<br>
            M - Toggle Map<br>
            ESC - Pause<br>
            <br>
            <strong>UI Navigation:</strong><br>
            Enter/N - Next Level<br>
            R - Restart<br>
            ESC - Main Menu<br>
            <br>
            <strong>Goal:</strong><br>
            Find keys, solve puzzles,<br>
            and reach the exit!
        `;
    }
}

// Performance monitoring
class PerformanceMonitor {
    constructor() {
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 0;
        this.avgFrameTime = 0;
        
        this.createFPSDisplay();
        this.startMonitoring();
    }
    
    createFPSDisplay() {
        const fpsDisplay = document.createElement('div');
        fpsDisplay.id = 'fpsDisplay';
        fpsDisplay.style.cssText = `
            position: absolute;
            top: 10px;
            left: 250px;
            color: #fff;
            font-family: monospace;
            font-size: 12px;
            background: rgba(0,0,0,0.7);
            padding: 5px;
            border-radius: 3px;
            z-index: 1000;
            pointer-events: none;
        `;
        document.body.appendChild(fpsDisplay);
    }
    
    startMonitoring() {
        const monitor = () => {
            const currentTime = performance.now();
            const deltaTime = currentTime - this.lastTime;
            
            this.frameCount++;
            
            // Update every second
            if (deltaTime >= 1000) {
                this.fps = Math.round((this.frameCount * 1000) / deltaTime);
                this.avgFrameTime = Math.round(deltaTime / this.frameCount * 100) / 100;
                
                const fpsDisplay = document.getElementById('fpsDisplay');
                if (fpsDisplay) {
                    fpsDisplay.innerHTML = `
                        FPS: ${this.fps}<br>
                        Frame: ${this.avgFrameTime}ms
                    `;
                }
                
                this.frameCount = 0;
                this.lastTime = currentTime;
            }
            
            requestAnimationFrame(monitor);
        };
        
        monitor();
    }
}

// Save/Load system
class SaveSystem {
    constructor() {
        this.saveKey = 'maze_escape_save';
    }
    
    saveGame(gameData) {
        try {
            const saveData = {
                timestamp: Date.now(),
                level: gameData.currentLevel,
                playerHealth: gameData.player ? gameData.player.health : 100,
                inventory: gameData.player ? gameData.player.inventory : [],
                settings: gameData.settings || {}
            };
            
            localStorage.setItem(this.saveKey, JSON.stringify(saveData));
            console.log('Game saved successfully');
            return true;
        } catch (error) {
            console.error('Failed to save game:', error);
            return false;
        }
    }
    
    loadGame() {
        try {
            const saveData = localStorage.getItem(this.saveKey);
            if (saveData) {
                return JSON.parse(saveData);
            }
        } catch (error) {
            console.error('Failed to load game:', error);
        }
        return null;
    }
    
    deleteSave() {
        try {
            localStorage.removeItem(this.saveKey);
            console.log('Save data deleted');
            return true;
        } catch (error) {
            console.error('Failed to delete save:', error);
            return false;
        }
    }
    
    hasSave() {
        return localStorage.getItem(this.saveKey) !== null;
    }
}

// Global instances
let mainController;
let performanceMonitor;
let saveSystem;

// Initialize everything when the page loads
function initializeMainController() {
    console.log('Initializing Main Controller...');
    
    // Only initialize if not already done
    if (mainController) {
        console.log('Main controller already initialized');
        return;
    }
    
    // Create main controller
    mainController = new Main();
    
    // Setup performance monitoring
    performanceMonitor = new PerformanceMonitor();
    
    // Initialize save system
    saveSystem = new SaveSystem();
    
    // Setup UI enhancements
    setupUIEnhancements();
    
    // Show initial instructions
    showWelcomeMessage();
    
    console.log('Main controller setup complete!');
}

function showWelcomeMessage() {
    console.log(`
    🎮 3D MAZE ESCAPE GAME 🎮
    
    Welcome to the ultimate maze adventure!
    
    🎯 Objective: Navigate through procedurally generated mazes,
       collect items, solve puzzles, and find the exit!
    
    🎮 Controls:
       • WASD - Move around
       • Shift - Run (faster movement)
       • Space - Jump
       • Mouse - Look around
       • E - Interact with objects
       • ESC - Pause game
    
    🔍 Features:
       ✓ Procedural maze generation
       ✓ First-person 3D gameplay
       ✓ Item collection system
       ✓ Key and door puzzles
       ✓ 3D spatial audio
       ✓ Progressive difficulty
    
    Click anywhere to begin your escape!
    `);
}

// Handle window unload to save game
window.addEventListener('beforeunload', () => {
    if (window.game && saveSystem) {
        saveSystem.saveGame({
            currentLevel: window.game.currentLevel,
            player: window.game.player,
            settings: window.game.settings
        });
    }
});