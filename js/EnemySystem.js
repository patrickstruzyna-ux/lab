class EnemySystem {
    constructor(scene, mazeGenerator) {
        this.scene = scene;
        this.mazeGenerator = mazeGenerator;
        this.enemies = [];
        this.enemyMaterials = {};
        this.enemyGeometries = {};
        
        this.spawnRate = 0.3; // 30% chance per suitable position
        this.maxEnemies = 16; // Increased for larger mazes
        
        // Enemy type definitions
        this.enemyTypes = {
            GUARD: {
                name: 'Guard',
                color: 0xff4444,
                emissiveColor: 0x440000,
                scale: { x: 1.0, y: 1.0, z: 1.0 },
                health: 100,
                speed: 1.5,
                attackDamage: 20,
                attackRange: 1.5,
                detectionRange: 5.0,
                attackCooldown: 2000,
                behavior: 'patrol'
            },
            SCOUT: {
                name: 'Scout',
                color: 0x44ff44,
                emissiveColor: 0x004400,
                scale: { x: 0.7, y: 0.8, z: 0.7 },
                health: 60,
                speed: 2.5,
                attackDamage: 15,
                attackRange: 1.2,
                detectionRange: 7.0,
                attackCooldown: 1500,
                behavior: 'scout'
            },
            HEAVY: {
                name: 'Heavy',
                color: 0x8844ff,
                emissiveColor: 0x220044,
                scale: { x: 1.4, y: 1.6, z: 1.4 },
                health: 200,
                speed: 0.8,
                attackDamage: 35,
                attackRange: 2.0,
                detectionRange: 4.0,
                attackCooldown: 3000,
                behavior: 'guard'
            },
            STALKER: {
                name: 'Stalker',
                color: 0x444444,
                emissiveColor: 0x111111,
                scale: { x: 0.9, y: 1.2, z: 0.9 },
                health: 80,
                speed: 2.0,
                attackDamage: 25,
                attackRange: 1.8,
                detectionRange: 6.0,
                attackCooldown: 1800,
                behavior: 'stalker'
            }
        };
        
        this.init();
        console.log('EnemySystem initialized with', Object.keys(this.enemyTypes).length, 'enemy types');
    }
    
    init() {
        // Create geometries for different enemy types
        this.enemyGeometries.standard = new THREE.CylinderGeometry(0.3, 0.3, 1.5, 8);
        this.enemyGeometries.small = new THREE.CylinderGeometry(0.21, 0.21, 1.2, 8);
        this.enemyGeometries.large = new THREE.CylinderGeometry(0.42, 0.42, 2.4, 8);
        this.enemyGeometries.tall = new THREE.CylinderGeometry(0.27, 0.27, 1.8, 8);
        
        // Create materials for different enemy types
        Object.keys(this.enemyTypes).forEach(typeKey => {
            const type = this.enemyTypes[typeKey];
            this.enemyMaterials[typeKey] = new THREE.MeshLambertMaterial({ 
                color: type.color,
                transparent: true,
                opacity: 0.9,
                emissive: type.emissiveColor,
                emissiveIntensity: 0.2
            });
        });
        
        // Create shared eye geometries
        this.eyeGeometry = new THREE.SphereGeometry(0.05, 8, 8);
        this.eyeMaterials = {
            GUARD: new THREE.MeshBasicMaterial({ 
                color: 0xff0000,
                emissive: 0xff0000,
                emissiveIntensity: 0.5
            }),
            SCOUT: new THREE.MeshBasicMaterial({ 
                color: 0x00ff00,
                emissive: 0x00ff00,
                emissiveIntensity: 0.5
            }),
            HEAVY: new THREE.MeshBasicMaterial({ 
                color: 0x8800ff,
                emissive: 0x8800ff,
                emissiveIntensity: 0.5
            }),
            STALKER: new THREE.MeshBasicMaterial({ 
                color: 0xff8800,
                emissive: 0xff8800,
                emissiveIntensity: 0.3
            })
        };
    }
    
    spawnEnemies() {
        if (!this.mazeGenerator || !this.mazeGenerator.cells) {
            console.log('Cannot spawn enemies: maze not generated yet');
            return;
        }
        
        const spawnPositions = this.mazeGenerator.getItemSpawnPositions();
        if (!spawnPositions || spawnPositions.length === 0) {
            console.log('No valid spawn positions found for enemies');
            return;
        }
        
        // Calculate enemy count based on maze size and type distribution
        const mazeArea = this.mazeGenerator.width * this.mazeGenerator.height;
        const baseEnemyCount = Math.min(
            Math.floor(spawnPositions.length * this.spawnRate),
            Math.floor(mazeArea / 400) + 20 // Scale with maze size for larger mazes
        );
        
        const numEnemies = Math.min(baseEnemyCount, 64); // Increased max for larger mazes
        
        // Clear existing enemies
        this.clearEnemies();
        
        // Define spawn probabilities for each enemy type
        const spawnWeights = {
            GUARD: 40,    // Most common
            SCOUT: 30,    // Fast and far-seeing
            HEAVY: 20,    // Tough but slow
            STALKER: 10   // Rare and dangerous
        };
        
        // Create weighted array for random selection
        const weightedTypes = [];
        Object.keys(spawnWeights).forEach(type => {
            for (let i = 0; i < spawnWeights[type]; i++) {
                weightedTypes.push(type);
            }
        });
        
        // Spawn new enemies with variety
        for (let i = 0; i < numEnemies; i++) {
            if (spawnPositions.length === 0) break;
            
            const randomIndex = Math.floor(Math.random() * spawnPositions.length);
            const position = spawnPositions.splice(randomIndex, 1)[0];
            
            // Select random enemy type based on weights
            const enemyType = weightedTypes[Math.floor(Math.random() * weightedTypes.length)];
            
            this.createEnemy(position.x, 0.75, position.z, enemyType);
        }
        
        console.log(`Spawned ${this.enemies.length} enemies of various types in ${mazeArea} area maze`);
    }
    
    createEnemy(x, y, z, type = 'GUARD') {
        const enemyTypeData = this.enemyTypes[type];
        const geometry = this.getGeometryForType(type);
        const material = this.enemyMaterials[type];
        
        const enemy = {
            mesh: new THREE.Mesh(geometry, material),
            type: type,
            typeData: enemyTypeData,
            position: new THREE.Vector3(x, y, z),
            velocity: new THREE.Vector3(0, 0, 0),
            health: enemyTypeData.health,
            maxHealth: enemyTypeData.health,
            speed: enemyTypeData.speed,
            attackDamage: enemyTypeData.attackDamage,
            attackRange: enemyTypeData.attackRange,
            detectionRange: enemyTypeData.detectionRange,
            lastAttackTime: 0,
            attackCooldown: enemyTypeData.attackCooldown,
            state: 'idle', // idle, patrol, chase, attack, stealth (for stalkers)
            patrolTarget: null,
            patrolTime: 0,
            patrolDuration: this.getPatrolDurationForType(type),
            boundingBox: new THREE.Box3(),
            lastPathfindTime: 0,
            pathfindCooldown: this.getPathfindCooldownForType(type),
            currentPath: [],
            pathIndex: 0,
            specialAbilityLastUsed: 0,
            specialAbilityCooldown: this.getSpecialAbilityCooldown(type)
        };
        
        // Scale the mesh based on enemy type
        const scale = enemyTypeData.scale;
        enemy.mesh.scale.set(scale.x, scale.y, scale.z);
        
        // Position the mesh
        enemy.mesh.position.copy(enemy.position);
        enemy.mesh.castShadow = true;
        enemy.mesh.receiveShadow = true;
        
        // Add spherical caps to make it more capsule-like (scaled appropriately)
        const capRadius = 0.3 * Math.max(scale.x, scale.z);
        const topCapGeometry = new THREE.SphereGeometry(capRadius, 8, 8);
        const bottomCapGeometry = new THREE.SphereGeometry(capRadius, 8, 8);
        
        const topCap = new THREE.Mesh(topCapGeometry, material);
        const bottomCap = new THREE.Mesh(bottomCapGeometry, material);
        
        const halfHeight = (1.5 * scale.y) / 2;
        topCap.position.set(0, halfHeight, 0);
        bottomCap.position.set(0, -halfHeight, 0);
        
        enemy.mesh.add(topCap);
        enemy.mesh.add(bottomCap);
        
        // Add glowing eyes specific to enemy type
        this.addEnemyEyes(enemy, type);
        
        // Add to scene and array
        this.scene.add(enemy.mesh);
        this.enemies.push(enemy);
        
        // Update bounding box
        this.updateEnemyBoundingBox(enemy);
        
        console.log(`Created ${enemyTypeData.name} enemy at (${x}, ${z})`);
        return enemy;
    }
    
    addEnemyEyes(enemy, type) {
        const eyeMaterial = this.eyeMaterials[type];
        const scale = enemy.typeData.scale;
        
        const leftEye = new THREE.Mesh(this.eyeGeometry, eyeMaterial);
        const rightEye = new THREE.Mesh(this.eyeGeometry, eyeMaterial);
        
        // Scale and position eyes based on enemy size
        const eyeScale = Math.max(scale.x, scale.z);
        leftEye.scale.setScalar(eyeScale);
        rightEye.scale.setScalar(eyeScale);
        
        const eyeOffsetX = 0.15 * scale.x;
        const eyeOffsetY = 0.4 * scale.y;
        const eyeOffsetZ = 0.25 * Math.max(scale.x, scale.z);
        
        leftEye.position.set(-eyeOffsetX, eyeOffsetY, eyeOffsetZ);
        rightEye.position.set(eyeOffsetX, eyeOffsetY, eyeOffsetZ);
        
        enemy.mesh.add(leftEye);
        enemy.mesh.add(rightEye);
        
        // Store references for animations
        enemy.leftEye = leftEye;
        enemy.rightEye = rightEye;
    }
    
    getGeometryForType(type) {
        switch (type) {
            case 'SCOUT':
                return this.enemyGeometries.small;
            case 'HEAVY':
                return this.enemyGeometries.large;
            case 'STALKER':
                return this.enemyGeometries.tall;
            default:
                return this.enemyGeometries.standard;
        }
    }
    
    getPatrolDurationForType(type) {
        switch (type) {
            case 'SCOUT':
                return 2000; // Fast patrol
            case 'HEAVY':
                return 5000; // Slow patrol
            case 'STALKER':
                return 4000; // Methodical patrol
            default:
                return 3000; // Standard patrol
        }
    }
    
    getPathfindCooldownForType(type) {
        switch (type) {
            case 'SCOUT':
                return 300; // Quick pathfinding
            case 'HEAVY':
                return 800; // Slower pathfinding
            case 'STALKER':
                return 400; // Smart pathfinding
            default:
                return 500; // Standard pathfinding
        }
    }
    
    getSpecialAbilityCooldown(type) {
        switch (type) {
            case 'SCOUT':
                return 8000; // Quick sprint ability
            case 'HEAVY':
                return 15000; // Charge attack
            case 'STALKER':
                return 12000; // Stealth ability
            default:
                return 10000; // No special ability
        }
    }
    
    update(deltaTime, playerPosition) {
        this.enemies.forEach(enemy => {
            this.updateEnemyAI(enemy, deltaTime, playerPosition);
            this.updateEnemyMovement(enemy, deltaTime);
            this.updateEnemyBoundingBox(enemy);
        });
    }
    
    updateEnemyAI(enemy, deltaTime, playerPosition) {
        const distanceToPlayer = enemy.position.distanceTo(playerPosition);
        const currentTime = Date.now();
        
        // State transitions
        switch (enemy.state) {
            case 'idle':
                if (distanceToPlayer <= enemy.detectionRange) {
                    if (this.mazeGenerator.hasLineOfSight(
                        enemy.position.x, enemy.position.z,
                        playerPosition.x, playerPosition.z
                    )) {
                        enemy.state = 'chase';
                        enemy.currentPath = [];
                    }
                } else {
                    // Start patrolling
                    if (!enemy.patrolTarget || enemy.patrolTime <= 0) {
                        this.setNewPatrolTarget(enemy);
                    }
                    enemy.state = 'patrol';
                }
                break;
                
            case 'patrol':
                if (distanceToPlayer <= enemy.detectionRange) {
                    if (this.mazeGenerator.hasLineOfSight(
                        enemy.position.x, enemy.position.z,
                        playerPosition.x, playerPosition.z
                    )) {
                        enemy.state = 'chase';
                        enemy.currentPath = [];
                        break;
                    }
                }
                
                enemy.patrolTime -= deltaTime * 1000;
                if (enemy.patrolTime <= 0 || 
                    (enemy.patrolTarget && enemy.position.distanceTo(enemy.patrolTarget) < 1.0)) {
                    this.setNewPatrolTarget(enemy);
                }
                break;
                
            case 'chase':
                if (distanceToPlayer > enemy.detectionRange * 1.5) {
                    enemy.state = 'idle';
                    enemy.currentPath = [];
                } else if (distanceToPlayer <= enemy.attackRange) {
                    enemy.state = 'attack';
                } else {
                    // Pathfind to player
                    if (currentTime - enemy.lastPathfindTime > enemy.pathfindCooldown) {
                        this.pathfindToTarget(enemy, playerPosition);
                        enemy.lastPathfindTime = currentTime;
                    }
                }
                break;
                
            case 'attack':
                if (distanceToPlayer > enemy.attackRange) {
                    enemy.state = 'chase';
                } else if (currentTime - enemy.lastAttackTime > enemy.attackCooldown) {
                    this.performAttack(enemy, playerPosition);
                    enemy.lastAttackTime = currentTime;
                }
                break;
        }
    }
    
    updateEnemyMovement(enemy, deltaTime) {
        let targetPosition = null;
        
        switch (enemy.state) {
            case 'patrol':
                targetPosition = enemy.patrolTarget;
                break;
                
            case 'chase':
                if (enemy.currentPath.length > 0) {
                    targetPosition = enemy.currentPath[enemy.pathIndex];
                    
                    // Check if reached current path point
                    if (enemy.position.distanceTo(targetPosition) < 0.5) {
                        enemy.pathIndex++;
                        if (enemy.pathIndex >= enemy.currentPath.length) {
                            enemy.currentPath = [];
                            enemy.pathIndex = 0;
                        }
                    }
                }
                break;
        }
        
        // Move towards target
        if (targetPosition && enemy.state !== 'attack') {
            const direction = new THREE.Vector3()
                .subVectors(targetPosition, enemy.position)
                .normalize();
            
            const moveDistance = enemy.speed * deltaTime;
            const newPosition = enemy.position.clone()
                .addScaledVector(direction, moveDistance);
            
            // Check collision with walls
            if (!this.checkEnemyWallCollision(newPosition)) {
                enemy.position.copy(newPosition);
                enemy.mesh.position.copy(enemy.position);
                
                // Rotate to face movement direction
                enemy.mesh.lookAt(targetPosition);
            }
        }
    }
    
    setNewPatrolTarget(enemy) {
        const emptyPositions = this.mazeGenerator.getEmptyPositions();
        const nearbyPositions = emptyPositions.filter(pos => {
            const distance = enemy.position.distanceTo(new THREE.Vector3(pos.x, enemy.position.y, pos.z));
            return distance >= 2 && distance <= 6;
        });
        
        if (nearbyPositions.length > 0) {
            const randomPos = nearbyPositions[Math.floor(Math.random() * nearbyPositions.length)];
            enemy.patrolTarget = new THREE.Vector3(randomPos.x, enemy.position.y, randomPos.z);
            enemy.patrolTime = enemy.patrolDuration;
        }
    }
    
    pathfindToTarget(enemy, target) {
        // Simple pathfinding - direct line if possible, otherwise find alternate route
        if (this.mazeGenerator.hasLineOfSight(
            enemy.position.x, enemy.position.z,
            target.x, target.z
        )) {
            enemy.currentPath = [target.clone()];
            enemy.pathIndex = 0;
        } else {
            // Use A* pathfinding for complex routes
            const path = this.findPath(enemy.position, target);
            if (path.length > 0) {
                enemy.currentPath = path;
                enemy.pathIndex = 0;
            }
        }
    }
    
    findPath(start, target) {
        // Simplified A* pathfinding
        const gridSize = 0.5;
        const startGrid = {
            x: Math.round(start.x / gridSize),
            z: Math.round(start.z / gridSize)
        };
        const targetGrid = {
            x: Math.round(target.x / gridSize),
            z: Math.round(target.z / gridSize)
        };
        
        // For now, return direct path - can be enhanced with proper A*
        const path = [];
        const steps = 5;
        
        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const point = new THREE.Vector3(
                start.x + (target.x - start.x) * t,
                start.y,
                start.z + (target.z - start.z) * t
            );
            path.push(point);
        }
        
        return path;
    }
    
    performAttack(enemy, playerPosition) {
        // Attack animation and damage dealing will be handled by GameManager
        console.log('Enemy attacks player!');
        return {
            damage: enemy.attackDamage,
            position: enemy.position.clone()
        };
    }
    
    checkEnemyWallCollision(position) {
        const radius = 0.3;
        const testPositions = [
            new THREE.Vector3(position.x + radius, position.y, position.z),
            new THREE.Vector3(position.x - radius, position.y, position.z),
            new THREE.Vector3(position.x, position.y, position.z + radius),
            new THREE.Vector3(position.x, position.y, position.z - radius)
        ];
        
        return testPositions.some(pos => 
            this.mazeGenerator.isWallAt(pos.x, pos.z)
        );
    }
    
    updateEnemyBoundingBox(enemy) {
        const radius = 0.3;
        const height = 1.5;
        
        const min = new THREE.Vector3(
            enemy.position.x - radius,
            enemy.position.y - height / 2,
            enemy.position.z - radius
        );
        const max = new THREE.Vector3(
            enemy.position.x + radius,
            enemy.position.y + height / 2,
            enemy.position.z + radius
        );
        
        enemy.boundingBox.setFromPoints([min, max]);
    }
    
    checkPlayerCollision(playerBoundingBox) {
        return this.enemies.filter(enemy => 
            enemy.health > 0 && enemy.boundingBox.intersectsBox(playerBoundingBox)
        );
    }
    
    getAttackingEnemies(playerPosition) {
        return this.enemies.filter(enemy => 
            enemy.state === 'attack' && 
            enemy.health > 0 &&
            enemy.position.distanceTo(playerPosition) <= enemy.attackRange
        );
    }
    
    damageEnemy(enemy, damage) {
        enemy.health -= damage;
        
        if (enemy.health <= 0) {
            this.removeEnemy(enemy);
        } else {
            // Visual feedback for damage
            enemy.mesh.material.emissive.setHex(0x440000);
            setTimeout(() => {
                if (enemy.mesh && enemy.mesh.material) {
                    enemy.mesh.material.emissive.setHex(0x000000);
                }
            }, 200);
        }
    }
    
    removeEnemy(enemy) {
        const index = this.enemies.indexOf(enemy);
        if (index > -1) {
            this.scene.remove(enemy.mesh);
            this.enemies.splice(index, 1);
        }
    }
    
    clearEnemies() {
        this.enemies.forEach(enemy => {
            this.scene.remove(enemy.mesh);
        });
        this.enemies = [];
    }
    
    getEnemyCount() {
        return this.enemies.length;
    }
    
    getAllEnemies() {
        return this.enemies;
    }
}