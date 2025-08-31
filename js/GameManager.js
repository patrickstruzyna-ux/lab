class GameManager {
    constructor() {
        console.log('GameManager constructor called');
        
        try {
            this.scene = null;
            this.camera = null;
            this.renderer = null;
            this.clock = new THREE.Clock();
            this.gameState = 'MENU'; // MENU, PLAYING, PAUSED, GAME_OVER, LEVEL_COMPLETE
            
            this.currentLevel = 1;
            this.maxLevel = 5;
            
            // Game components
            this.mazeGenerator = null;
            this.player = null;
            this.itemSystem = null;
            this.enemySystem = null;
            this.audioManager = null;
            
            // Input handling
            this.keys = {};
            this.mouseMovement = { x: 0, y: 0 };
            this.isPointerLocked = false;
            
            // Initialize settings manager
            this.settingsManager = new SettingsManager();
            this.settingsUI = null;
            
            // Legacy settings reference (for compatibility)
            this.settings = this.settingsManager.settings;
            
            this.init();
        } catch (error) {
            console.error('Error in GameManager constructor:', error);
            throw error;
        }
    }
    
    init() {
        try {
            console.log('Initializing GameManager components...');
            
            console.log('Setting up renderer...');
            this.setupRenderer();
            
            console.log('Setting up scene...');
            this.setupScene();
            
            console.log('Setting up lighting...');
            this.setupLighting();
            
            console.log('Setting up event listeners...');
            this.setupEventListeners();
            
            console.log('Setting up UI...');
            this.setupUI();
            
            // Initialize game components
            console.log('Creating game components...');
            
            console.log('Creating MazeGenerator...');
            this.mazeGenerator = new MazeGenerator();
            
            console.log('Creating ItemSystem...');
            this.itemSystem = new ItemSystem();
            
            console.log('Creating EnemySystem...');
            this.enemySystem = new EnemySystem(this.scene, this.mazeGenerator);
            
            console.log('Creating AudioManager...');
            this.audioManager = new AudioManager();
            
            // Initialize settings UI
            console.log('Creating SettingsUI...');
            this.settingsUI = new SettingsUI(this.settingsManager);
            
            // Initialize FPS monitor
            console.log('Creating PerformanceMonitor...');
            this.performanceMonitor = new PerformanceMonitor();
            window.performanceMonitor = this.performanceMonitor;
            
            // Initialize minimap functionality
            console.log('Setting up minimap...');
            this.setupMinimap();
            
            // Apply initial settings
            console.log('Applying settings...');
            this.settingsManager.applyAllSettings();
            
            // Start the game loop
            console.log('Starting game loop...');
            this.startGameLoop();
            
            console.log('Game Manager initialized successfully');
        } catch (error) {
            console.error('Error during GameManager initialization:', error);
            console.error('Error stack:', error.stack);
            
            // Show error to user
            const loadingScreen = document.getElementById('loadingScreen');
            if (loadingScreen) {
                loadingScreen.innerHTML = `
                    <div style="text-align: center; color: #ff4444;">
                        <h2>Game Initialization Error</h2>
                        <p>Error: ${error.message}</p>
                        <button class="menu-button" onclick="location.reload()" style="margin-top: 20px;">Reload Page</button>
                    </div>
                `;
                loadingScreen.style.display = 'flex';
            }
            
            throw error;
        }
    }
    
    setupRenderer() {
        const canvas = document.getElementById('gameCanvas');
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        
        // Enhanced shadow mapping for better lighting
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Better gamma correction and tone mapping
        this.renderer.gammaFactor = 2.2;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        
        // Light sky background
        this.renderer.setClearColor(0xcce7ff);
        
        console.log('Enhanced renderer setup complete');
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        // Soft daytime fog with light blue-gray color
        this.scene.fog = new THREE.Fog(0xb8d4e3, 15, 60);
        
        // Light sky blue background
        this.scene.background = new THREE.Color(0xcce7ff);
        
        // Setup camera
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(1, 1.8, 1); // Standard eye height
        
        console.log('Enhanced scene setup complete');
    }
    
    setupLighting() {
        // Enhanced ambient light for better base visibility
        const ambientLight = new THREE.AmbientLight(0x8899bb, 0.6);
        this.scene.add(ambientLight);
        
        // Main directional light (warm sunlight)
        const directionalLight = new THREE.DirectionalLight(0xffeecc, 0.8);
        directionalLight.position.set(15, 25, 15);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 60;
        directionalLight.shadow.camera.left = -30;
        directionalLight.shadow.camera.right = 30;
        directionalLight.shadow.camera.top = 30;
        directionalLight.shadow.camera.bottom = -30;
        this.scene.add(directionalLight);
        
        // Secondary fill light for better illumination
        const fillLight = new THREE.DirectionalLight(0xccddff, 0.4);
        fillLight.position.set(-10, 15, -10);
        fillLight.castShadow = false;
        this.scene.add(fillLight);
        
        // Atmospheric hemisphere light for natural outdoor lighting
        const hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x8b7355, 0.3);
        this.scene.add(hemisphereLight);
        
        console.log('Enhanced lighting setup complete');
    }
    
    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (event) => this.onKeyDown(event));
        document.addEventListener('keyup', (event) => this.onKeyUp(event));
        
        // Mouse events
        document.addEventListener('mousemove', (event) => this.onMouseMove(event));
        document.addEventListener('click', (event) => {
            if (this.gameState === 'PLAYING' && this.isPointerLocked) {
                event.preventDefault();
                this.playerAttack();
            } else {
                this.requestPointerLock();
            }
        });
        
        // Pointer lock events
        document.addEventListener('pointerlockchange', () => this.onPointerLockChange());
        
        // Window events
        window.addEventListener('resize', () => this.onWindowResize());
        
        console.log('Event listeners setup complete');
    }
    
    setupUI() {
        // Update HUD elements
        this.updateHealthBar(100);
        this.updateObjective('Find the exit and escape the maze!');
        
        console.log('UI setup complete');
    }
    
    setupMinimap() {
        const minimapCanvas = document.getElementById('minimap');
        if (!minimapCanvas) {
            console.warn('Minimap canvas not found');
            return;
        }
        
        this.minimapCtx = minimapCanvas.getContext('2d');
        minimapCanvas.width = 200;
        minimapCanvas.height = 200;
        
        // Start minimap update loop
        this.updateMinimap();
        
        console.log('Minimap setup complete');
    }
    
    updateMinimap() {
        if (!this.minimapCtx || !this.gameState || this.gameState !== 'PLAYING') {
            requestAnimationFrame(() => this.updateMinimap());
            return;
        }
        
        const ctx = this.minimapCtx;
        const canvas = ctx.canvas;
        
        // Clear minimap with dark background
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw maze if available
        if (this.mazeGenerator && this.mazeGenerator.cells) {
            this.drawMaze(ctx, canvas);
        }
        
        // Draw player position and direction
        if (this.player) {
            this.drawPlayer(ctx, canvas);
        }
        
        // Draw enemies
        if (this.enemySystem) {
            this.drawEnemies(ctx, canvas);
        }
        
        // Draw items
        if (this.itemSystem) {
            this.drawItems(ctx, canvas);
        }
        
        // Draw exploration stats
        this.drawExplorationStats(ctx, canvas);
        
        requestAnimationFrame(() => this.updateMinimap());
    }
    
    drawMaze(ctx, canvas) {
        const maze = this.mazeGenerator;
        const player = this.player;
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
    
    drawPlayer(ctx, canvas) {
        const player = this.player;
        const maze = this.mazeGenerator;
        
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
        const itemSystem = this.itemSystem;
        const maze = this.mazeGenerator;
        const player = this.player;
        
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
        const enemySystem = this.enemySystem;
        const maze = this.mazeGenerator;
        const player = this.player;
        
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
        const player = this.player;
        const maze = this.mazeGenerator;
        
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
    
    onKeyDown(event) {
        this.keys[event.code] = true;
        
        switch(event.code) {
            case 'Escape':
                event.preventDefault();
                this.togglePause();
                break;
            case 'KeyE':
                if (this.gameState === 'PLAYING') {
                    this.handleInteraction();
                }
                break;
            case 'Tab':
                event.preventDefault();
                if (this.gameState === 'PLAYING') {
                    // Only toggle inventory if settings are not open
                    if (!this.settingsUI || !this.settingsUI.isVisible) {
                        this.toggleInventory();
                    }
                }
                break;
            case 'KeyM':
                event.preventDefault();
                if (this.gameState === 'PLAYING' || this.gameState === 'PAUSED') {
                    this.toggleMap();
                }
                break;
            case 'Enter':
            case 'Space':
                if (this.gameState === 'LEVEL_COMPLETE') {
                    event.preventDefault();
                    this.nextLevel();
                } else if (this.gameState === 'GAME_OVER') {
                    event.preventDefault();
                    this.restartLevel();
                }
                break;
            case 'KeyN':
                if (this.gameState === 'LEVEL_COMPLETE') {
                    event.preventDefault();
                    this.nextLevel();
                }
                break;
            case 'KeyR':
                if (this.gameState === 'GAME_OVER') {
                    event.preventDefault();
                    this.restartLevel();
                }
                break;
            case 'KeyF':
                if (this.gameState === 'PLAYING') {
                    event.preventDefault();
                    this.playerAttack();
                }
                break;
        }
    }
    
    onKeyUp(event) {
        this.keys[event.code] = false;
    }
    
    onMouseMove(event) {
        if (this.isPointerLocked && this.gameState === 'PLAYING') {
            const sensitivity = this.settingsManager.get('mouseSensitivity');
            const invertY = this.settingsManager.get('invertMouseY');
            
            this.mouseMovement.x = event.movementX * sensitivity;
            this.mouseMovement.y = event.movementY * sensitivity * (invertY ? -1 : 1);
        }
    }
    
    requestPointerLock() {
        if (this.gameState === 'PLAYING') {
            document.body.requestPointerLock();
        }
    }
    
    onPointerLockChange() {
        this.isPointerLocked = document.pointerLockElement === document.body;
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    startGame() {
        console.log('Starting game...');
        this.showLoadingScreen();
        
        // Small delay to show loading screen
        setTimeout(() => {
            try {
                this.loadLevel(this.currentLevel);
                this.hideLoadingScreen();
                this.setGameState('PLAYING');
                console.log('Game started successfully');
            } catch (error) {
                console.error('Error starting game:', error);
                this.hideLoadingScreen();
                alert('Error starting game. Please check the console for details.');
            }
        }, 1000);
    }
    
    loadLevel(levelNumber) {
        console.log(`Loading level ${levelNumber}`);
        
        try {
            // Clear existing level
            this.clearLevel();
            console.log('Previous level cleared');
            
            // Generate new maze (quadrupled size)
            const baseMazeSize = Math.min(80 + (levelNumber - 1) * 20, 200); // Quadrupled from 20 + (levelNumber - 1) * 5, 50
            console.log(`Generating maze of size ${baseMazeSize}x${baseMazeSize}`);
            
            const mazeData = this.mazeGenerator.generate(baseMazeSize, baseMazeSize);
            console.log('Maze data generated:', mazeData);
            
            this.buildMazeGeometry(mazeData);
            console.log('Maze geometry built');
            
            // Initialize player
            if (!this.player) {
                console.log('Creating new player');
                this.player = new Player(this.camera, this.scene);
            }
            
            // Set player start position
            const startPos = this.mazeGenerator.getStartPosition();
            console.log('Setting player start position:', startPos);
            this.player.setPosition(startPos.x, 1.8, startPos.z);
            
            // Spawn items
            console.log('Spawning items');
            this.itemSystem.spawnItems(this.scene, mazeData, this.mazeGenerator);
            
            // Spawn enemies
            console.log('Spawning enemies');
            this.enemySystem.spawnEnemies();
            
            // Update objective
            this.updateObjective(`Level ${levelNumber}: Find the exit!`);
            
            console.log(`Level ${levelNumber} loaded successfully`);
        } catch (error) {
            console.error('Error loading level:', error);
            throw error;
        }
    }
    
    buildMazeGeometry(mazeData) {
        const wallGeometry = new THREE.BoxGeometry(1, 3, 1);
        
        // Create multiple wall materials for variation
        const wallMaterials = [
            new THREE.MeshLambertMaterial({ 
                color: 0xd4b08a, // Warm stone
                roughness: 0.8
            }),
            new THREE.MeshLambertMaterial({ 
                color: 0xc4a584, // Darker stone
                roughness: 0.9
            }),
            new THREE.MeshLambertMaterial({ 
                color: 0xb8967a, // Weathered stone
                roughness: 0.85
            }),
            new THREE.MeshLambertMaterial({ 
                color: 0xa8856f, // Ancient stone
                roughness: 0.95
            })
        ];
        
        const floorGeometry = new THREE.PlaneGeometry(mazeData.width, mazeData.height);
        
        // Create multiple floor materials for variation
        const floorMaterials = [
            new THREE.MeshLambertMaterial({ 
                color: 0x7fb069, // Natural grass
                roughness: 0.9
            }),
            new THREE.MeshLambertMaterial({ 
                color: 0x6fa05a, // Dark grass
                roughness: 0.95
            }),
            new THREE.MeshLambertMaterial({ 
                color: 0x8fc078, // Light grass
                roughness: 0.85
            })
        ];
        
        // Create floor with slight texture variation
        const floor = new THREE.Mesh(floorGeometry, floorMaterials[0]);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(mazeData.width / 2, 0, mazeData.height / 2);
        floor.receiveShadow = true;
        this.scene.add(floor);
        
        // Add some floor patches for variety
        for (let i = 0; i < Math.floor(mazeData.width * mazeData.height * 0.05); i++) {
            const x = Math.random() * mazeData.width;
            const z = Math.random() * mazeData.height;
            const patchGeometry = new THREE.PlaneGeometry(2, 2);
            const patch = new THREE.Mesh(patchGeometry, floorMaterials[1 + Math.floor(Math.random() * 2)]);
            patch.rotation.x = -Math.PI / 2;
            patch.position.set(x, 0.01, z);
            patch.receiveShadow = true;
            this.scene.add(patch);
        }
        
        // Create walls with varying materials
        for (let x = 0; x < mazeData.width; x++) {
            for (let z = 0; z < mazeData.height; z++) {
                if (mazeData.cells[x][z] === 1) {
                    // Use different materials based on position for variation
                    const materialIndex = (x + z * 2) % wallMaterials.length;
                    const wall = new THREE.Mesh(wallGeometry, wallMaterials[materialIndex]);
                    wall.position.set(x + 0.5, 1.5, z + 0.5);
                    wall.castShadow = true;
                    wall.receiveShadow = true;
                    this.scene.add(wall);
                    
                    // Occasionally add wall decorations
                    if (Math.random() < 0.15) {
                        this.addWallDecoration(x + 0.5, z + 0.5);
                    }
                }
            }
        }
        
        // Create enhanced exit marker
        const exitPos = this.mazeGenerator.getExitPosition();
        const exitGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.2);
        const exitMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x32cd32, 
            emissive: 0x006600,
            emissiveIntensity: 0.3
        });
        const exitMarker = new THREE.Mesh(exitGeometry, exitMaterial);
        exitMarker.position.set(exitPos.x, 0.1, exitPos.z);
        exitMarker.name = 'exit';
        exitMarker.castShadow = true;
        
        // Add a glowing effect above the exit
        const exitGlowGeometry = new THREE.CylinderGeometry(0.3, 0.6, 0.1);
        const exitGlowMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x90ee90,
            transparent: true,
            opacity: 0.6
        });
        const exitGlow = new THREE.Mesh(exitGlowGeometry, exitGlowMaterial);
        exitGlow.position.set(exitPos.x, 2, exitPos.z);
        
        this.scene.add(exitMarker);
        this.scene.add(exitGlow);
        
        console.log('Enhanced maze geometry with texture variations built');
    }
    
    addWallDecoration(x, z) {
        // Add small decorative elements to walls
        const decorations = [
            // Small moss patches
            () => {
                const mossGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.05);
                const mossMaterial = new THREE.MeshLambertMaterial({ color: 0x4a6741 });
                const moss = new THREE.Mesh(mossGeometry, mossMaterial);
                moss.position.set(x + (Math.random() - 0.5) * 0.4, 1 + Math.random() * 2, z + (Math.random() - 0.5) * 0.4);
                return moss;
            },
            // Small cracks or damage
            () => {
                const crackGeometry = new THREE.BoxGeometry(0.1, 0.8, 0.02);
                const crackMaterial = new THREE.MeshLambertMaterial({ color: 0x3a3a3a });
                const crack = new THREE.Mesh(crackGeometry, crackMaterial);
                crack.position.set(x + (Math.random() - 0.5) * 0.4, 1.5, z + (Math.random() - 0.5) * 0.4);
                return crack;
            },
            // Small stone protrusions
            () => {
                const stoneGeometry = new THREE.BoxGeometry(0.2, 0.2, 0.1);
                const stoneMaterial = new THREE.MeshLambertMaterial({ color: 0x9a8570 });
                const stone = new THREE.Mesh(stoneGeometry, stoneMaterial);
                stone.position.set(x + (Math.random() - 0.5) * 0.4, 0.5 + Math.random() * 2, z + (Math.random() - 0.5) * 0.4);
                return stone;
            }
        ];
        
        const decoration = decorations[Math.floor(Math.random() * decorations.length)]();
        decoration.castShadow = true;
        this.scene.add(decoration);
    }
    
    clearLevel() {
        // Clear enemies first
        if (this.enemySystem) {
            this.enemySystem.clearEnemies();
        }
        
        // Remove all maze geometry and items
        const objectsToRemove = [];
        this.scene.traverse((child) => {
            if (child.isMesh && child !== this.camera) {
                objectsToRemove.push(child);
            }
        });
        
        objectsToRemove.forEach((obj) => {
            this.scene.remove(obj);
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        });
        
        console.log('Level cleared');
    }
    
    setGameState(newState) {
        this.gameState = newState;
        this.updateUIForGameState();
        console.log(`Game state changed to: ${newState}`);
    }
    
    updateUIForGameState() {
        const mainMenu = document.getElementById('mainMenu');
        const pauseMenu = document.getElementById('pauseMenu');
        const gameOverScreen = document.getElementById('gameOverScreen');
        const levelCompleteScreen = document.getElementById('levelCompleteScreen');
        const hud = document.getElementById('hud');
        
        // Hide all menus
        mainMenu.style.display = 'none';
        pauseMenu.style.display = 'none';
        gameOverScreen.style.display = 'none';
        levelCompleteScreen.style.display = 'none';
        hud.style.display = 'none';
        
        switch(this.gameState) {
            case 'MENU':
                mainMenu.style.display = 'flex';
                break;
            case 'PLAYING':
                hud.style.display = 'block';
                break;
            case 'PAUSED':
                hud.style.display = 'block';
                pauseMenu.style.display = 'flex';
                break;
            case 'GAME_OVER':
                gameOverScreen.style.display = 'flex';
                break;
            case 'LEVEL_COMPLETE':
                levelCompleteScreen.style.display = 'flex';
                break;
        }
    }
    
    togglePause() {
        if (this.gameState === 'PLAYING') {
            this.setGameState('PAUSED');
            document.exitPointerLock();
        } else if (this.gameState === 'PAUSED') {
            this.setGameState('PLAYING');
        }
    }
    
    handleInteraction() {
        if (this.player) {
            this.player.interact(this.itemSystem);
        }
    }
    
    toggleInventory() {
        if (!this.inventoryUI) {
            this.createInventoryUI();
        }
        
        this.inventoryUI.toggle();
        
        // Play UI sound if available
        if (this.audioManager) {
            this.audioManager.playUISound('click');
        }
    }
    
    createInventoryUI() {
        this.inventoryUI = new InventoryUI(this.player, this.itemSystem);
    }
    
    toggleMap() {
        const minimap = document.getElementById('minimap');
        if (minimap) {
            const isVisible = minimap.style.display !== 'none';
            minimap.style.display = isVisible ? 'none' : 'block';
            console.log(`Map ${isVisible ? 'hidden' : 'shown'}`);
            
            // Play UI sound if available
            if (this.audioManager) {
                this.audioManager.playUISound('click');
            }
        }
    }
    
    showLoadingScreen() {
        document.getElementById('loadingScreen').style.display = 'flex';
    }
    
    hideLoadingScreen() {
        document.getElementById('loadingScreen').style.display = 'none';
    }
    
    updateHealthBar(health) {
        const healthFill = document.getElementById('healthFill');
        healthFill.style.width = `${health}%`;
    }
    
    updateObjective(text) {
        document.getElementById('objective').textContent = text;
    }
    
    showInteractionPrompt(text) {
        const prompt = document.getElementById('interactionPrompt');
        prompt.textContent = text;
        prompt.style.display = 'block';
    }
    
    hideInteractionPrompt() {
        document.getElementById('interactionPrompt').style.display = 'none';
    }
    
    checkLevelComplete() {
        if (this.player && this.player.isAtExit()) {
            this.completeLevel();
        }
    }
    
    completeLevel() {
        console.log('Level completed!');
        this.setGameState('LEVEL_COMPLETE');
        this.audioManager.playSound('levelComplete');
    }
    
    nextLevel() {
        this.currentLevel++;
        if (this.currentLevel > this.maxLevel) {
            this.currentLevel = 1; // Loop back to first level
        }
        this.startGame();
    }
    
    restartLevel() {
        this.startGame();
    }
    
    backToMainMenu() {
        this.setGameState('MENU');
        document.exitPointerLock();
    }
    
    resumeGame() {
        this.setGameState('PLAYING');
    }
    
    showMainMenu() {
        this.setGameState('MENU');
        document.exitPointerLock();
    }
    
    gameOver() {
        console.log('Game over!');
        this.setGameState('GAME_OVER');
        this.audioManager.playSound('gameOver');
    }
    
    damagePlayer(damage) {
        if (this.player) {
            this.player.takeDamage(damage);
            this.updateHealthBar(this.player.getHealth());
            
            // Visual feedback
            this.showDamageEffect();
            
            // Check for game over
            if (this.player.getHealth() <= 0) {
                this.gameOver();
            }
        }
    }
    
    showDamageEffect() {
        // Flash red overlay
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(255, 0, 0, 0.3);
            pointer-events: none;
            z-index: 9999;
        `;
        document.body.appendChild(overlay);
        
        setTimeout(() => {
            document.body.removeChild(overlay);
        }, 200);
    }
    
    // Player attack method (called when player attacks)
    playerAttack() {
        if (!this.player || !this.enemySystem) return;
        
        // Trigger attack animation effects
        this.showAttackAnimation();
        
        const playerPos = this.player.getPosition();
        const attackRange = 2.0;
        const attackDamage = 50;
        
        // Show attack range indicator
        this.showAttackRange(playerPos, attackRange);
        
        // Find enemies in attack range
        const nearbyEnemies = this.enemySystem.getAllEnemies().filter(enemy => {
            return enemy.position.distanceTo(playerPos) <= attackRange;
        });
        
        // Damage the closest enemy
        if (nearbyEnemies.length > 0) {
            const closestEnemy = nearbyEnemies.reduce((closest, enemy) => {
                const distToCurrent = enemy.position.distanceTo(playerPos);
                const distToClosest = closest.position.distanceTo(playerPos);
                return distToCurrent < distToClosest ? enemy : closest;
            });
            
            this.enemySystem.damageEnemy(closestEnemy, attackDamage);
            
            // Show hit effect
            this.showHitEffect(closestEnemy.position);
            
            // Play attack sound
            if (this.audioManager) {
                this.audioManager.playSound('attack');
            }
            
            console.log('Player attacked enemy!');
        } else {
            // Play miss sound
            if (this.audioManager) {
                this.audioManager.playSound('miss');
            }
        }
    }
    
    showAttackAnimation() {
        // Camera shake effect
        this.addCameraShake(0.1, 200);
        
        // Screen flash effect
        const flashOverlay = document.createElement('div');
        flashOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(255, 255, 0, 0.2);
            pointer-events: none;
            z-index: 9998;
            animation: attackFlash 0.1s ease-out;
        `;
        
        // Add flash animation keyframes if not already added
        if (!document.getElementById('attackAnimationStyles')) {
            const style = document.createElement('style');
            style.id = 'attackAnimationStyles';
            style.textContent = `
                @keyframes attackFlash {
                    0% { opacity: 1; }
                    100% { opacity: 0; }
                }
                @keyframes hitPulse {
                    0% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.5); opacity: 0.7; }
                    100% { transform: scale(2); opacity: 0; }
                }
                @keyframes rangeIndicator {
                    0% { transform: scale(0); opacity: 1; }
                    100% { transform: scale(1); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(flashOverlay);
        
        setTimeout(() => {
            if (flashOverlay.parentNode) {
                document.body.removeChild(flashOverlay);
            }
        }, 100);
    }
    
    addCameraShake(intensity, duration) {
        if (!this.camera || this.cameraShaking) return;
        
        this.cameraShaking = true;
        const originalPosition = this.camera.position.clone();
        const startTime = Date.now();
        
        const shake = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress >= 1) {
                this.camera.position.copy(originalPosition);
                this.cameraShaking = false;
                return;
            }
            
            const shakeAmount = intensity * (1 - progress);
            this.camera.position.x = originalPosition.x + (Math.random() - 0.5) * shakeAmount;
            this.camera.position.y = originalPosition.y + (Math.random() - 0.5) * shakeAmount;
            this.camera.position.z = originalPosition.z + (Math.random() - 0.5) * shakeAmount;
            
            requestAnimationFrame(shake);
        };
        
        shake();
    }
    
    showAttackRange(playerPos, range) {
        // Create a visual range indicator in the game world
        const rangeGeometry = new THREE.RingGeometry(range - 0.1, range, 16);
        const rangeMaterial = new THREE.MeshBasicMaterial({
            color: 0xff4444,
            opacity: 0.3,
            transparent: true,
            side: THREE.DoubleSide
        });
        
        const rangeIndicator = new THREE.Mesh(rangeGeometry, rangeMaterial);
        rangeIndicator.position.set(playerPos.x, playerPos.y - 0.9, playerPos.z);
        rangeIndicator.rotation.x = -Math.PI / 2;
        
        this.scene.add(rangeIndicator);
        
        // Animate and remove the indicator
        let scale = 0;
        const animate = () => {
            scale += 0.1;
            rangeIndicator.scale.set(scale, scale, 1);
            rangeIndicator.material.opacity = 0.3 * (1 - scale);
            
            if (scale >= 1) {
                this.scene.remove(rangeIndicator);
                rangeGeometry.dispose();
                rangeMaterial.dispose();
                return;
            }
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }
    
    showHitEffect(position) {
        // Create hit effect particles
        const particleCount = 10;
        const particles = [];
        
        for (let i = 0; i < particleCount; i++) {
            const particleGeometry = new THREE.SphereGeometry(0.05, 8, 8);
            const particleMaterial = new THREE.MeshBasicMaterial({
                color: 0xff4444,
                transparent: true,
                opacity: 1
            });
            
            const particle = new THREE.Mesh(particleGeometry, particleMaterial);
            particle.position.copy(position);
            
            // Random velocity
            particle.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                Math.random() * 2,
                (Math.random() - 0.5) * 2
            );
            
            this.scene.add(particle);
            particles.push({ mesh: particle, geometry: particleGeometry, material: particleMaterial });
        }
        
        // Animate particles
        const animateParticles = () => {
            let activeParticles = 0;
            
            particles.forEach(particle => {
                if (!particle.mesh.parent) return;
                
                // Update position
                particle.mesh.position.add(particle.mesh.velocity.clone().multiplyScalar(0.02));
                particle.mesh.velocity.y -= 0.01; // Gravity
                
                // Fade out
                particle.material.opacity -= 0.02;
                
                if (particle.material.opacity <= 0) {
                    this.scene.remove(particle.mesh);
                    particle.geometry.dispose();
                    particle.material.dispose();
                } else {
                    activeParticles++;
                }
            });
            
            if (activeParticles > 0) {
                requestAnimationFrame(animateParticles);
            }
        };
        
        animateParticles();
    }
    
    update() {
        if (this.gameState !== 'PLAYING') return;
        
        const deltaTime = this.clock.getDelta();
        
        // Update player
        if (this.player) {
            this.player.update(deltaTime, this.keys, this.mouseMovement);
            this.mouseMovement.x = 0;
            this.mouseMovement.y = 0;
        }
        
        // Update enemy system
        if (this.enemySystem && this.player) {
            this.enemySystem.update(deltaTime, this.player.getPosition());
            
            // Check enemy attacks
            const attackingEnemies = this.enemySystem.getAttackingEnemies(this.player.getPosition());
            if (attackingEnemies.length > 0) {
                const currentTime = Date.now();
                attackingEnemies.forEach(enemy => {
                    if (currentTime - enemy.lastAttackTime > enemy.attackCooldown) {
                        this.damagePlayer(enemy.attackDamage);
                        enemy.lastAttackTime = currentTime;
                    }
                });
            }
            
            // Check player collision with enemies
            const collidingEnemies = this.enemySystem.checkPlayerCollision(this.player.boundingBox);
            if (collidingEnemies.length > 0) {
                // Push player away from enemies
                const playerPos = this.player.getPosition();
                collidingEnemies.forEach(enemy => {
                    const pushDirection = new THREE.Vector3()
                        .subVectors(playerPos, enemy.position)
                        .normalize()
                        .multiplyScalar(0.1);
                    
                    const newPos = playerPos.clone().add(pushDirection);
                    if (!this.mazeGenerator.isWallAt(newPos.x, newPos.z)) {
                        this.player.setPosition(newPos.x, newPos.y, newPos.z);
                    }
                });
            }
        }
        
        // Update item system
        if (this.itemSystem) {
            this.itemSystem.update(deltaTime);
        }
        
        // Check for level completion
        this.checkLevelComplete();
    }
    
    render() {
        this.renderer.render(this.scene, this.camera);
    }
    
    startGameLoop() {
        console.log('Starting game loop...');
        this.gameLoop();
    }
    
    gameLoop() {
        requestAnimationFrame(() => this.gameLoop());
        this.update();
        this.render();
    }
}

// Performance monitoring class
class PerformanceMonitor {
    constructor() {
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 0;
        this.avgFrameTime = 0;
        this.isVisible = false;
        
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
            display: none;
        `;
        document.body.appendChild(fpsDisplay);
    }
    
    setVisibility(visible) {
        this.isVisible = visible;
        const fpsDisplay = document.getElementById('fpsDisplay');
        if (fpsDisplay) {
            fpsDisplay.style.display = visible ? 'block' : 'none';
        }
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
                if (fpsDisplay && this.isVisible) {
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

// Inventory UI system
class InventoryUI {
    constructor(player, itemSystem) {
        this.player = player;
        this.itemSystem = itemSystem;
        this.isVisible = false;
        this.selectedSlot = -1;
        
        this.createInventoryInterface();
        this.setupEventListeners();
        
        console.log('InventoryUI initialized');
    }
    
    createInventoryInterface() {
        // Create main inventory container
        const inventoryContainer = document.createElement('div');
        inventoryContainer.id = 'inventoryModal';
        inventoryContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 2500;
            font-family: Arial, sans-serif;
        `;
        
        // Create inventory panel
        const inventoryPanel = document.createElement('div');
        inventoryPanel.style.cssText = `
            background: linear-gradient(135deg, #2c3e50, #34495e);
            border: 2px solid #3498db;
            border-radius: 15px;
            padding: 30px;
            min-width: 500px;
            max-width: 80vw;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
        `;
        
        // Create header
        const header = document.createElement('h2');
        header.textContent = 'Inventory';
        header.style.cssText = `
            color: #ecf0f1;
            text-align: center;
            margin-bottom: 20px;
            font-size: 24px;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
        `;
        
        // Create tabs
        const tabContainer = document.createElement('div');
        tabContainer.style.cssText = `
            display: flex;
            margin-bottom: 20px;
            border-bottom: 2px solid #34495e;
        `;
        
        const tabs = [
            { id: 'all', label: 'All Items', active: true },
            { id: 'keys', label: 'Keys', active: false },
            { id: 'tools', label: 'Tools', active: false },
            { id: 'consumables', label: 'Consumables', active: false }
        ];
        
        tabs.forEach(tab => {
            const tabButton = document.createElement('button');
            tabButton.textContent = tab.label;
            tabButton.dataset.tab = tab.id;
            tabButton.className = `inventory-tab ${tab.active ? 'active' : ''}`;
            tabButton.style.cssText = `
                background: ${tab.active ? '#3498db' : 'transparent'};
                border: none;
                color: #ecf0f1;
                padding: 10px 20px;
                cursor: pointer;
                border-radius: 5px 5px 0 0;
                margin-right: 5px;
                transition: all 0.3s ease;
                font-size: 14px;
            `;
            
            tabButton.addEventListener('click', () => this.switchTab(tab.id));
            tabButton.addEventListener('mouseenter', () => {
                if (!tabButton.classList.contains('active')) {
                    tabButton.style.background = 'rgba(52, 152, 219, 0.3)';
                }
            });
            tabButton.addEventListener('mouseleave', () => {
                if (!tabButton.classList.contains('active')) {
                    tabButton.style.background = 'transparent';
                }
            });
            
            tabContainer.appendChild(tabButton);
        });
        
        // Create inventory grid
        const inventoryGrid = document.createElement('div');
        inventoryGrid.id = 'inventoryGrid';
        inventoryGrid.style.cssText = `
            display: grid;
            grid-template-columns: repeat(8, 1fr);
            gap: 10px;
            margin-bottom: 20px;
        `;
        
        // Create 32 inventory slots (4 rows of 8)
        for (let i = 0; i < 32; i++) {
            const slot = document.createElement('div');
            slot.className = 'inventory-slot-extended';
            slot.dataset.slot = i;
            slot.style.cssText = `
                width: 50px;
                height: 50px;
                border: 2px solid #7f8c8d;
                background: rgba(44, 62, 80, 0.8);
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 20px;
                cursor: pointer;
                transition: all 0.3s ease;
                position: relative;
            `;
            
            slot.addEventListener('click', () => this.selectSlot(i));
            slot.addEventListener('mouseenter', () => this.showSlotTooltip(slot, i));
            slot.addEventListener('mouseleave', () => this.hideSlotTooltip());
            
            inventoryGrid.appendChild(slot);
        }
        
        // Create item details panel
        const detailsPanel = document.createElement('div');
        detailsPanel.id = 'itemDetails';
        detailsPanel.style.cssText = `
            background: rgba(44, 62, 80, 0.5);
            border: 1px solid #7f8c8d;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 20px;
            min-height: 80px;
            color: #ecf0f1;
        `;
        
        detailsPanel.innerHTML = `
            <div id="itemName" style="font-weight: bold; font-size: 16px; margin-bottom: 5px;">Select an item</div>
            <div id="itemDescription" style="font-size: 14px; color: #bdc3c7;">Click on an item slot to view details</div>
        `;
        
        // Create action buttons
        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = `
            display: flex;
            justify-content: space-around;
            gap: 10px;
        `;
        
        const useButton = document.createElement('button');
        useButton.textContent = 'Use Item';
        useButton.id = 'useItemButton';
        useButton.disabled = true;
        useButton.style.cssText = `
            background: #27ae60;
            border: none;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 14px;
        `;
        
        const dropButton = document.createElement('button');
        dropButton.textContent = 'Drop Item';
        dropButton.id = 'dropItemButton';
        dropButton.disabled = true;
        dropButton.style.cssText = `
            background: #e74c3c;
            border: none;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 14px;
        `;
        
        const closeButton = document.createElement('button');
        closeButton.textContent = 'Close';
        closeButton.style.cssText = `
            background: #95a5a6;
            border: none;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 14px;
        `;
        
        useButton.addEventListener('click', () => this.useSelectedItem());
        dropButton.addEventListener('click', () => this.dropSelectedItem());
        closeButton.addEventListener('click', () => this.hide());
        
        buttonContainer.appendChild(useButton);
        buttonContainer.appendChild(dropButton);
        buttonContainer.appendChild(closeButton);
        
        // Assemble the interface
        inventoryPanel.appendChild(header);
        inventoryPanel.appendChild(tabContainer);
        inventoryPanel.appendChild(inventoryGrid);
        inventoryPanel.appendChild(detailsPanel);
        inventoryPanel.appendChild(buttonContainer);
        inventoryContainer.appendChild(inventoryPanel);
        document.body.appendChild(inventoryContainer);
        
        this.inventoryContainer = inventoryContainer;
        this.activeTab = 'all';
    }
    
    setupEventListeners() {
        // ESC key to close inventory
        document.addEventListener('keydown', (event) => {
            if (event.code === 'Escape' && this.isVisible) {
                event.preventDefault();
                this.hide();
            }
        });
    }
    
    toggle() {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }
    
    show() {
        this.inventoryContainer.style.display = 'flex';
        this.isVisible = true;
        this.refreshInventory();
        
        // Pause game if it's running
        if (window.game && window.game.gameState === 'PLAYING') {
            window.game.gameState = 'PAUSED';
        }
    }
    
    hide() {
        this.inventoryContainer.style.display = 'none';
        this.isVisible = false;
        this.selectedSlot = -1;
        
        // Resume game if it was paused
        if (window.game && window.game.gameState === 'PAUSED') {
            window.game.gameState = 'PLAYING';
        }
    }
    
    refreshInventory() {
        const inventory = this.player.inventory || [];
        const slots = document.querySelectorAll('.inventory-slot-extended');
        
        slots.forEach((slot, index) => {
            const item = inventory[index];
            slot.innerHTML = '';
            
            if (item) {
                slot.style.borderColor = '#f39c12';
                slot.style.background = 'rgba(243, 156, 18, 0.2)';
                
                const icon = document.createElement('div');
                icon.textContent = item.icon || '?';
                icon.style.cssText = 'font-size: 20px; color: #f39c12;';
                slot.appendChild(icon);
                
                // Add quantity indicator if applicable
                if (item.quantity && item.quantity > 1) {
                    const quantity = document.createElement('div');
                    quantity.textContent = item.quantity;
                    quantity.style.cssText = `
                        position: absolute;
                        bottom: 2px;
                        right: 2px;
                        background: #e74c3c;
                        color: white;
                        border-radius: 50%;
                        width: 16px;
                        height: 16px;
                        font-size: 10px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    `;
                    slot.appendChild(quantity);
                }
            } else {
                slot.style.borderColor = '#7f8c8d';
                slot.style.background = 'rgba(44, 62, 80, 0.8)';
            }
        });
        
        this.updateItemDetails();
    }
    
    switchTab(tabId) {
        this.activeTab = tabId;
        
        // Update tab buttons
        document.querySelectorAll('.inventory-tab').forEach(tab => {
            tab.classList.remove('active');
            tab.style.background = 'transparent';
        });
        
        const activeTab = document.querySelector(`[data-tab="${tabId}"]`);
        if (activeTab) {
            activeTab.classList.add('active');
            activeTab.style.background = '#3498db';
        }
        
        this.filterInventory();
    }
    
    filterInventory() {
        const inventory = this.player.inventory || [];
        const filteredItems = this.activeTab === 'all' ? inventory : 
                             inventory.filter(item => item.category === this.activeTab);
        
        const slots = document.querySelectorAll('.inventory-slot-extended');
        
        slots.forEach((slot, index) => {
            slot.innerHTML = '';
            slot.style.borderColor = '#7f8c8d';
            slot.style.background = 'rgba(44, 62, 80, 0.8)';
            
            const item = filteredItems[index];
            if (item) {
                slot.style.borderColor = '#f39c12';
                slot.style.background = 'rgba(243, 156, 18, 0.2)';
                
                const icon = document.createElement('div');
                icon.textContent = item.icon || '?';
                icon.style.cssText = 'font-size: 20px; color: #f39c12;';
                slot.appendChild(icon);
            }
        });
    }
    
    selectSlot(slotIndex) {
        this.selectedSlot = slotIndex;
        
        // Update visual selection
        document.querySelectorAll('.inventory-slot-extended').forEach((slot, index) => {
            if (index === slotIndex) {
                slot.style.borderColor = '#3498db';
                slot.style.boxShadow = '0 0 10px rgba(52, 152, 219, 0.5)';
            } else {
                const item = this.player.inventory[index];
                slot.style.borderColor = item ? '#f39c12' : '#7f8c8d';
                slot.style.boxShadow = 'none';
            }
        });
        
        this.updateItemDetails();
        this.updateActionButtons();
    }
    
    updateItemDetails() {
        const item = this.selectedSlot >= 0 ? this.player.inventory[this.selectedSlot] : null;
        const nameEl = document.getElementById('itemName');
        const descEl = document.getElementById('itemDescription');
        
        if (item) {
            nameEl.textContent = item.name || 'Unknown Item';
            descEl.textContent = item.description || 'No description available.';
        } else {
            nameEl.textContent = 'Select an item';
            descEl.textContent = 'Click on an item slot to view details';
        }
    }
    
    updateActionButtons() {
        const useBtn = document.getElementById('useItemButton');
        const dropBtn = document.getElementById('dropItemButton');
        const hasItem = this.selectedSlot >= 0 && this.player.inventory[this.selectedSlot];
        
        useBtn.disabled = !hasItem;
        dropBtn.disabled = !hasItem;
        
        useBtn.style.opacity = hasItem ? '1' : '0.5';
        dropBtn.style.opacity = hasItem ? '1' : '0.5';
        useBtn.style.cursor = hasItem ? 'pointer' : 'not-allowed';
        dropBtn.style.cursor = hasItem ? 'pointer' : 'not-allowed';
    }
    
    useSelectedItem() {
        if (this.selectedSlot >= 0 && this.player.inventory[this.selectedSlot]) {
            const item = this.player.inventory[this.selectedSlot];
            
            // Implement item usage logic based on item type
            switch (item.type) {
                case 'key':
                    console.log(`Used ${item.name}`);
                    break;
                case 'health_potion':
                    this.player.heal(50);
                    this.player.removeItem(item.type);
                    break;
                case 'tool':
                    console.log(`Equipped ${item.name}`);
                    break;
                default:
                    console.log(`Used ${item.name}`);
            }
            
            this.refreshInventory();
            
            // Play sound
            if (window.game && window.game.audioManager) {
                window.game.audioManager.playUISound('use');
            }
        }
    }
    
    dropSelectedItem() {
        if (this.selectedSlot >= 0 && this.player.inventory[this.selectedSlot]) {
            const item = this.player.inventory[this.selectedSlot];
            
            // Remove from inventory
            this.player.inventory.splice(this.selectedSlot, 1);
            
            // Spawn item in world (basic implementation)
            if (this.itemSystem) {
                const playerPos = this.player.getPosition();
                this.itemSystem.spawnItem(item.type, {
                    x: playerPos.x + Math.random() - 0.5,
                    y: playerPos.y,
                    z: playerPos.z + Math.random() - 0.5
                });
            }
            
            this.selectedSlot = -1;
            this.refreshInventory();
            
            // Play sound
            if (window.game && window.game.audioManager) {
                window.game.audioManager.playUISound('drop');
            }
            
            console.log(`Dropped ${item.name}`);
        }
    }
    
    showSlotTooltip(slot, index) {
        const item = this.player.inventory[index];
        if (!item) return;
        
        const tooltip = document.createElement('div');
        tooltip.id = 'slotTooltip';
        tooltip.style.cssText = `
            position: absolute;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 8px;
            border-radius: 4px;
            font-size: 12px;
            pointer-events: none;
            z-index: 3000;
            max-width: 200px;
            border: 1px solid #7f8c8d;
        `;
        
        tooltip.innerHTML = `
            <div style="font-weight: bold; color: #f39c12;">${item.name}</div>
            <div style="font-size: 11px; color: #bdc3c7; margin-top: 2px;">${item.description || 'No description'}</div>
        `;
        
        document.body.appendChild(tooltip);
        
        // Position tooltip near the slot
        const rect = slot.getBoundingClientRect();
        tooltip.style.left = rect.right + 10 + 'px';
        tooltip.style.top = rect.top + 'px';
    }
    
    hideSlotTooltip() {
        const tooltip = document.getElementById('slotTooltip');
        if (tooltip) {
            document.body.removeChild(tooltip);
        }
    }
}