class Player {
    constructor(camera, scene) {
        this.camera = camera;
        this.scene = scene;
        
        // Movement properties
        this.position = new THREE.Vector3();
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        
        // Player stats
        this.health = 100;
        this.maxHealth = 100;
        
        // Movement speeds (will be updated from settings)
        this.walkSpeed = 3.0;
        this.runSpeed = 5.0;
        this.jumpSpeed = 5.0;
        
        this.isGrounded = true;
        this.isRunning = false;
        
        // Camera controls
        this.yaw = 0; // Horizontal rotation
        this.pitch = 0; // Vertical rotation
        this.maxPitch = Math.PI / 3; // 60 degrees up/down
        
        // Collision detection
        this.boundingBox = new THREE.Box3();
        this.playerRadius = 0.3;
        this.playerHeight = 1.8;
        
        // Interaction
        this.interactionRange = 2.0;
        this.nearbyInteractables = [];
        
        // Inventory
        this.inventory = [];
        this.maxInventorySlots = 12;
        this.quickSlots = [null, null, null, null]; // First 4 inventory slots
        
        // Flashlight
        this.flashlight = this.createFlashlight();
        this.camera.add(this.flashlight);
        this.scene.add(this.camera);
        
        // Physics
        this.gravity = -15.0;
        this.terminalVelocity = -20.0;
        
        // Exploration tracking
        this.exploredAreas = new Set();
        this.explorationRadius = 2.0; // How far around the player to mark as explored
        this.lastExplorationUpdate = 0;
        this.explorationUpdateInterval = 100; // Update every 100ms
        
        console.log('Player initialized');
    }
    
    createFlashlight() {
        const flashlight = new THREE.SpotLight(0xffffff, 1, 10, Math.PI / 6, 0.3);
        flashlight.position.set(0, 0, 0);
        flashlight.target.position.set(0, 0, -1);
        flashlight.castShadow = true;
        flashlight.shadow.mapSize.width = 1024;
        flashlight.shadow.mapSize.height = 1024;
        
        return flashlight;
    }
    
    setPosition(x, y, z) {
        this.position.set(x, y, z);
        this.camera.position.copy(this.position);
        this.updateBoundingBox();
        
        // Clear exploration when starting new level/position
        this.clearExploredAreas();
    }
    
    updateBoundingBox() {
        const min = new THREE.Vector3(
            this.position.x - this.playerRadius,
            this.position.y - this.playerHeight / 2,
            this.position.z - this.playerRadius
        );
        const max = new THREE.Vector3(
            this.position.x + this.playerRadius,
            this.position.y + this.playerHeight / 2,
            this.position.z + this.playerRadius
        );
        
        this.boundingBox.setFromPoints([min, max]);
    }
    
    update(deltaTime, keys, mouseMovement) {
        this.handleMouseLook(mouseMovement);
        this.handleMovement(deltaTime, keys);
        this.applyPhysics(deltaTime);
        this.updateCamera();
        this.checkInteractables();
        this.updateFlashlight();
        this.updateExploration();
    }
    
    handleMouseLook(mouseMovement) {
        this.yaw -= mouseMovement.x;
        this.pitch -= mouseMovement.y;
        
        // Clamp pitch to prevent over-rotation
        this.pitch = Math.max(-this.maxPitch, Math.min(this.maxPitch, this.pitch));
    }
    
    handleMovement(deltaTime, keys) {
        this.direction.set(0, 0, 0);
        
        // Update movement speeds from settings if available
        this.updateMovementSettings();
        
        // Check if running
        this.isRunning = keys['ShiftLeft'] || keys['ShiftRight'];
        const currentSpeed = this.isRunning ? this.runSpeed : this.walkSpeed;
        
        // Calculate movement direction based on camera orientation
        const forward = new THREE.Vector3(0, 0, -1);
        const right = new THREE.Vector3(1, 0, 0);
        
        // Rotate directions by yaw (horizontal rotation only)
        forward.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
        right.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
        
        // Apply movement input
        if (keys['KeyW']) this.direction.add(forward);
        if (keys['KeyS']) this.direction.sub(forward);
        if (keys['KeyA']) this.direction.sub(right);
        if (keys['KeyD']) this.direction.add(right);
        
        // Normalize and apply speed
        if (this.direction.length() > 0) {
            this.direction.normalize();
            this.direction.multiplyScalar(currentSpeed);
        }
        
        // Jumping
        if (keys['Space'] && this.isGrounded) {
            this.velocity.y = this.jumpSpeed;
            this.isGrounded = false;
        }
        
        // Set horizontal velocity
        this.velocity.x = this.direction.x;
        this.velocity.z = this.direction.z;
    }
    
    applyPhysics(deltaTime) {
        // Apply gravity
        if (!this.isGrounded) {
            this.velocity.y += this.gravity * deltaTime;
            this.velocity.y = Math.max(this.velocity.y, this.terminalVelocity);
        }
        
        // Calculate new position
        const newPosition = this.position.clone();
        newPosition.addScaledVector(this.velocity, deltaTime);
        
        // Check collisions and update position
        this.resolveCollisions(newPosition);
        
        // Update camera position
        this.camera.position.copy(this.position);
        this.updateBoundingBox();
    }
    
    resolveCollisions(newPosition) {
        // Horizontal collision detection (X and Z axes)
        const testPositionX = new THREE.Vector3(newPosition.x, this.position.y, this.position.z);
        const testPositionZ = new THREE.Vector3(this.position.x, this.position.y, newPosition.z);
        
        if (!this.checkWallCollision(testPositionX)) {
            this.position.x = newPosition.x;
        } else {
            this.velocity.x = 0;
        }
        
        if (!this.checkWallCollision(testPositionZ)) {
            this.position.z = newPosition.z;
        } else {
            this.velocity.z = 0;
        }
        
        // Vertical collision detection (Y axis)
        const testPositionY = new THREE.Vector3(this.position.x, newPosition.y, this.position.z);
        
        if (!this.checkWallCollision(testPositionY) && newPosition.y >= 1.8) {
            this.position.y = newPosition.y;
            
            // Check if landed on ground
            if (this.velocity.y <= 0 && this.position.y <= 1.8) {
                this.position.y = 1.8;
                this.velocity.y = 0;
                this.isGrounded = true;
            }
        } else {
            // Hit ceiling or ground
            if (this.velocity.y > 0) {
                // Hit ceiling
                this.velocity.y = 0;
            } else {
                // Hit ground
                this.position.y = 1.8;
                this.velocity.y = 0;
                this.isGrounded = true;
            }
        }
    }
    
    checkWallCollision(position) {
        // Get current maze generator instance from game
        if (!window.game || !window.game.mazeGenerator) {
            return false;
        }
        
        const maze = window.game.mazeGenerator;
        
        // Check collision points around player cylinder
        const checkPoints = [
            { x: position.x + this.playerRadius, z: position.z },
            { x: position.x - this.playerRadius, z: position.z },
            { x: position.x, z: position.z + this.playerRadius },
            { x: position.x, z: position.z - this.playerRadius },
            { x: position.x + this.playerRadius * 0.7, z: position.z + this.playerRadius * 0.7 },
            { x: position.x - this.playerRadius * 0.7, z: position.z + this.playerRadius * 0.7 },
            { x: position.x + this.playerRadius * 0.7, z: position.z - this.playerRadius * 0.7 },
            { x: position.x - this.playerRadius * 0.7, z: position.z - this.playerRadius * 0.7 }
        ];
        
        for (const point of checkPoints) {
            if (maze.isWallAt(point.x, point.z)) {
                return true;
            }
        }
        
        return false;
    }
    
    updateCamera() {
        // Apply rotation to camera
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = this.yaw;
        this.camera.rotation.x = this.pitch;
    }
    
    updateFlashlight() {
        // Update flashlight target based on camera direction
        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyQuaternion(this.camera.quaternion);
        
        this.flashlight.target.position.copy(this.camera.position);
        this.flashlight.target.position.add(direction);
    }
    
    checkInteractables() {
        this.nearbyInteractables = [];
        
        // Check for nearby interactable objects
        const interactionSphere = new THREE.Sphere(this.position, this.interactionRange);
        
        this.scene.traverse((object) => {
            if (object.userData && object.userData.interactable) {
                const distance = this.position.distanceTo(object.position);
                if (distance <= this.interactionRange) {
                    this.nearbyInteractables.push({
                        object: object,
                        distance: distance
                    });
                }
            }
        });
        
        // Sort by distance
        this.nearbyInteractables.sort((a, b) => a.distance - b.distance);
        
        // Update interaction prompt
        if (this.nearbyInteractables.length > 0) {
            const nearest = this.nearbyInteractables[0];
            const promptText = nearest.object.userData.interactionText || 'Press E to interact';
            window.game.showInteractionPrompt(promptText);
        } else {
            window.game.hideInteractionPrompt();
        }
    }
    
    interact(itemSystem) {
        if (this.nearbyInteractables.length === 0) return;
        
        const nearest = this.nearbyInteractables[0].object;
        
        if (nearest.userData.type === 'item') {
            this.pickupItem(nearest, itemSystem);
        } else if (nearest.userData.type === 'door') {
            this.interactWithDoor(nearest);
        } else if (nearest.userData.type === 'exit') {
            this.reachExit();
        }
    }
    
    pickupItem(itemObject, itemSystem) {
        if (this.inventory.length >= this.maxInventorySlots) {
            console.log('Inventory full!');
            return;
        }
        
        const itemType = itemObject.userData.itemType;
        console.log(`Picked up: ${itemType}`);
        
        // Add to inventory
        this.inventory.push({
            type: itemType,
            name: itemObject.userData.name || itemType,
            icon: itemObject.userData.icon || '?'
        });
        
        // Update quick slots
        this.updateQuickSlots();
        
        // Remove from scene
        this.scene.remove(itemObject);
        
        // Play pickup sound
        if (window.game.audioManager) {
            window.game.audioManager.playSound('pickup');
        }
        
        // Update UI
        this.updateInventoryUI();
    }
    
    interactWithDoor(doorObject) {
        const requiredKey = doorObject.userData.requiredKey;
        
        if (!requiredKey || this.hasItem(requiredKey)) {
            // Open door
            console.log('Door opened!');
            
            if (requiredKey) {
                this.removeItem(requiredKey);
            }
            
            // Remove door from scene
            this.scene.remove(doorObject);
            
            // Play door sound
            if (window.game.audioManager) {
                window.game.audioManager.playSound('doorOpen');
            }
        } else {
            console.log(`Need ${requiredKey} to open this door`);
            
            if (window.game.audioManager) {
                window.game.audioManager.playSound('doorLocked');
            }
        }
    }
    
    reachExit() {
        console.log('Reached exit!');
        if (window.game) {
            window.game.completeLevel();
        }
    }
    
    hasItem(itemType) {
        return this.inventory.some(item => item.type === itemType);
    }
    
    removeItem(itemType) {
        const index = this.inventory.findIndex(item => item.type === itemType);
        if (index !== -1) {
            this.inventory.splice(index, 1);
            this.updateQuickSlots();
            this.updateInventoryUI();
        }
    }
    
    updateQuickSlots() {
        for (let i = 0; i < 4; i++) {
            this.quickSlots[i] = this.inventory[i] || null;
        }
    }
    
    updateInventoryUI() {
        // Update inventory display
        for (let i = 0; i < 4; i++) {
            const slot = document.querySelector(`[data-slot="${i}"]`);
            if (slot) {
                if (this.quickSlots[i]) {
                    slot.textContent = this.quickSlots[i].icon;
                    slot.classList.add('has-item');
                    slot.title = this.quickSlots[i].name;
                } else {
                    slot.textContent = '';
                    slot.classList.remove('has-item');
                    slot.title = '';
                }
            }
        }
    }
    
    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        window.game.updateHealthBar(this.health);
        
        if (this.health <= 0) {
            this.die();
        }
    }
    
    getHealth() {
        return this.health;
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
        window.game.updateHealthBar(this.health);
    }
    
    die() {
        console.log('Player died!');
        if (window.game) {
            window.game.gameOver();
        }
    }
    
    isAtExit() {
        if (!window.game || !window.game.mazeGenerator) {
            return false;
        }
        
        const exitPos = window.game.mazeGenerator.getExitPosition();
        const distance = this.position.distanceTo(new THREE.Vector3(exitPos.x, this.position.y, exitPos.z));
        
        return distance < 1.0; // Within 1 unit of exit
    }
    
    getPosition() {
        return this.position.clone();
    }
    
    getDirection() {
        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyQuaternion(this.camera.quaternion);
        return direction;
    }
    
    // Update movement settings from SettingsManager
    updateMovementSettings() {
        if (window.game && window.game.settingsManager) {
            this.walkSpeed = window.game.settingsManager.get('walkSpeed');
            this.runSpeed = window.game.settingsManager.get('runSpeed');
            this.jumpSpeed = window.game.settingsManager.get('jumpHeight');
        }
    }
    
    // Update mouse settings (called when settings change)
    updateMouseSettings(settings) {
        // Mouse settings are handled in GameManager's onMouseMove
        // This method exists for consistency and future extensions
        console.log('Mouse settings updated');
    }
    
    // Get current movement settings for UI display
    getMovementSettings() {
        return {
            walkSpeed: this.walkSpeed,
            runSpeed: this.runSpeed,
            jumpSpeed: this.jumpSpeed
        };
    }
    
    // Exploration tracking methods
    updateExploration() {
        const currentTime = Date.now();
        if (currentTime - this.lastExplorationUpdate < this.explorationUpdateInterval) {
            return;
        }
        
        this.lastExplorationUpdate = currentTime;
        
        // Mark areas around player as explored
        const playerX = Math.floor(this.position.x);
        const playerZ = Math.floor(this.position.z);
        
        for (let x = playerX - this.explorationRadius; x <= playerX + this.explorationRadius; x++) {
            for (let z = playerZ - this.explorationRadius; z <= playerZ + this.explorationRadius; z++) {
                const distance = Math.sqrt((x - this.position.x) ** 2 + (z - this.position.z) ** 2);
                if (distance <= this.explorationRadius) {
                    this.exploredAreas.add(`${x},${z}`);
                }
            }
        }
    }
    
    isAreaExplored(x, z) {
        return this.exploredAreas.has(`${Math.floor(x)},${Math.floor(z)}`);
    }
    
    getExploredAreas() {
        return this.exploredAreas;
    }
    
    clearExploredAreas() {
        this.exploredAreas.clear();
    }
    
    getExplorationPercentage(mazeWidth, mazeHeight) {
        if (!window.game || !window.game.mazeGenerator) return 0;
        
        const totalEmptyAreas = window.game.mazeGenerator.getEmptyPositions().length;
        const exploredCount = Array.from(this.exploredAreas).filter(coord => {
            const [x, z] = coord.split(',').map(Number);
            return !window.game.mazeGenerator.isWallAt(x, z);
        }).length;
        
        return Math.min(100, Math.floor((exploredCount / totalEmptyAreas) * 100));
    }
}