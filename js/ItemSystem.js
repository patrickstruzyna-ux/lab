class ItemSystem {
    constructor() {
        this.items = [];
        this.itemTypes = {
            // Keys
            'bronze_key': {
                name: 'Bronze Key',
                icon: '🗝️',
                color: 0xcd7f32,
                category: 'key',
                description: 'Opens bronze doors'
            },
            'silver_key': {
                name: 'Silver Key',
                icon: '🔑',
                color: 0xc0c0c0,
                category: 'key',
                description: 'Opens silver doors'
            },
            'gold_key': {
                name: 'Gold Key',
                icon: '🗝️',
                color: 0xffd700,
                category: 'key',
                description: 'Opens gold doors'
            },
            'master_key': {
                name: 'Master Key',
                icon: '🔐',
                color: 0x8b4513,
                category: 'key',
                description: 'Opens any door'
            },
            
            // Tools
            'flashlight': {
                name: 'Flashlight',
                icon: '🔦',
                color: 0x333333,
                category: 'tool',
                description: 'Lights up dark areas'
            },
            'rope': {
                name: 'Rope',
                icon: '🪢',
                color: 0x8b4513,
                category: 'tool',
                description: 'Useful for climbing'
            },
            'crowbar': {
                name: 'Crowbar',
                icon: '🔧',
                color: 0x666666,
                category: 'tool',
                description: 'Force open locked containers'
            },
            
            // Consumables
            'health_potion': {
                name: 'Health Potion',
                icon: '🧪',
                color: 0xff0000,
                category: 'consumable',
                description: 'Restores 50 health',
                effect: 'heal',
                value: 50
            },
            'energy_drink': {
                name: 'Energy Drink',
                icon: '⚡',
                color: 0x00ffff,
                category: 'consumable',
                description: 'Temporarily increases speed',
                effect: 'speed_boost',
                value: 1.5,
                duration: 30
            },
            
            // Collectibles
            'coin': {
                name: 'Gold Coin',
                icon: '🪙',
                color: 0xffd700,
                category: 'collectible',
                description: 'Valuable treasure',
                value: 10
            },
            'gem': {
                name: 'Precious Gem',
                icon: '💎',
                color: 0x0088ff,
                category: 'collectible',
                description: 'Rare and valuable',
                value: 50
            },
            'artifact': {
                name: 'Ancient Artifact',
                icon: '🏺',
                color: 0x8b4513,
                category: 'collectible',
                description: 'Mysterious ancient relic',
                value: 100
            },
            
            // Map fragments
            'map_fragment': {
                name: 'Map Fragment',
                icon: '🗺️',
                color: 0xf4e4bc,
                category: 'map',
                description: 'Reveals part of the maze'
            }
        };
        
        this.spawnedItems = [];
        this.animationTime = 0;
        
        console.log('Item System initialized');
    }
    
    spawnItems(scene, mazeData, mazeGenerator) {
        this.clearItems(scene);
        
        if (!mazeGenerator || !mazeGenerator.cells) {
            console.log('Cannot spawn items: maze not generated yet');
            return;
        }
        
        const spawnPositions = mazeGenerator.getItemSpawnPositions();
        if (!spawnPositions || spawnPositions.length === 0) {
            console.log('No valid spawn positions found for items');
            return;
        }
        
        const itemCount = Math.floor(spawnPositions.length * 0.3); // 30% of available positions
        
        console.log(`Spawning ${itemCount} items`);
        
        // Shuffle spawn positions
        const shuffledPositions = [...spawnPositions].sort(() => Math.random() - 0.5);
        
        for (let i = 0; i < Math.min(itemCount, shuffledPositions.length); i++) {
            const position = shuffledPositions[i];
            const itemType = this.selectRandomItemType();
            this.spawnItem(scene, itemType, position);
        }
        
        // Always spawn at least one key for progression
        this.ensureProgressionItems(scene, shuffledPositions);
    }
    
    selectRandomItemType() {
        const weights = {
            'coin': 0.3,
            'health_potion': 0.2,
            'bronze_key': 0.15,
            'silver_key': 0.1,
            'gem': 0.08,
            'energy_drink': 0.07,
            'gold_key': 0.05,
            'map_fragment': 0.03,
            'artifact': 0.02
        };
        
        const random = Math.random();
        let cumulativeWeight = 0;
        
        for (const [itemType, weight] of Object.entries(weights)) {
            cumulativeWeight += weight;
            if (random <= cumulativeWeight) {
                return itemType;
            }
        }
        
        return 'coin'; // Fallback
    }
    
    ensureProgressionItems(scene, positions) {
        // Ensure at least one key exists for doors
        const keyTypes = ['bronze_key', 'silver_key', 'gold_key'];
        const randomKey = keyTypes[Math.floor(Math.random() * keyTypes.length)];
        
        if (positions.length > 0) {
            const keyPosition = positions[Math.floor(Math.random() * positions.length)];
            this.spawnItem(scene, randomKey, keyPosition);
        }
    }
    
    spawnItem(scene, itemType, position) {
        const itemConfig = this.itemTypes[itemType];
        if (!itemConfig) {
            console.warn(`Unknown item type: ${itemType}`);
            return;
        }
        
        // Create item geometry
        let geometry;
        let material;
        
        switch (itemConfig.category) {
            case 'key':
                geometry = new THREE.CylinderGeometry(0.1, 0.1, 0.3, 8);
                break;
            case 'tool':
                geometry = new THREE.BoxGeometry(0.2, 0.1, 0.4);
                break;
            case 'consumable':
                geometry = new THREE.CylinderGeometry(0.15, 0.15, 0.3, 8);
                break;
            case 'collectible':
                geometry = new THREE.OctahedronGeometry(0.2);
                break;
            case 'map':
                geometry = new THREE.PlaneGeometry(0.3, 0.2);
                break;
            default:
                geometry = new THREE.SphereGeometry(0.15);
        }
        
        material = new THREE.MeshLambertMaterial({
            color: itemConfig.color,
            emissive: itemConfig.color,
            emissiveIntensity: 0.2
        });
        
        const itemMesh = new THREE.Mesh(geometry, material);
        itemMesh.position.set(position.x, 0.5, position.z);
        itemMesh.castShadow = true;
        
        // Add user data for interaction
        itemMesh.userData = {
            interactable: true,
            type: 'item',
            itemType: itemType,
            name: itemConfig.name,
            icon: itemConfig.icon,
            description: itemConfig.description,
            interactionText: `Press E to pick up ${itemConfig.name}`
        };
        
        // Add glow effect
        this.addGlowEffect(itemMesh, itemConfig.color);
        
        scene.add(itemMesh);
        this.spawnedItems.push(itemMesh);
        
        console.log(`Spawned ${itemType} at (${position.x}, ${position.z})`);
    }
    
    addGlowEffect(itemMesh, color) {
        // Create a slightly larger geometry for the glow
        const glowGeometry = itemMesh.geometry.clone();
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide
        });
        
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.scale.multiplyScalar(1.2);
        itemMesh.add(glow);
    }
    
    clearItems(scene) {
        this.spawnedItems.forEach(item => {
            scene.remove(item);
            if (item.geometry) item.geometry.dispose();
            if (item.material) item.material.dispose();
        });
        this.spawnedItems = [];
    }
    
    update(deltaTime) {
        this.animationTime += deltaTime;
        
        // Animate items (floating and rotating)
        this.spawnedItems.forEach(item => {
            if (item.parent) { // Still in scene
                // Floating animation
                const floatOffset = Math.sin(this.animationTime * 2 + item.position.x + item.position.z) * 0.1;
                item.position.y = 0.5 + floatOffset;
                
                // Rotation animation
                item.rotation.y = this.animationTime * 0.5;
                
                // Pulsing glow
                if (item.children.length > 0) {
                    const glow = item.children[0];
                    if (glow.material) {
                        const pulse = (Math.sin(this.animationTime * 3) + 1) * 0.15 + 0.2;
                        glow.material.opacity = pulse;
                    }
                }
            }
        });
    }
    
    createDoor(scene, position, keyType, orientation = 0) {
        const doorGeometry = new THREE.BoxGeometry(0.1, 2.5, 1);
        let doorColor;
        
        // Set door color based on required key
        switch (keyType) {
            case 'bronze_key':
                doorColor = 0xcd7f32;
                break;
            case 'silver_key':
                doorColor = 0xc0c0c0;
                break;
            case 'gold_key':
                doorColor = 0xffd700;
                break;
            default:
                doorColor = 0x8b4513; // Brown for generic doors
        }
        
        const doorMaterial = new THREE.MeshLambertMaterial({ color: doorColor });
        const door = new THREE.Mesh(doorGeometry, doorMaterial);
        
        door.position.set(position.x, 1.25, position.z);
        door.rotation.y = orientation;
        door.castShadow = true;
        door.receiveShadow = true;
        
        // Add user data for interaction
        door.userData = {
            interactable: true,
            type: 'door',
            requiredKey: keyType,
            interactionText: keyType ? `Press E (requires ${this.itemTypes[keyType]?.name})` : 'Press E to open door'
        };
        
        scene.add(door);
        return door;
    }
    
    createChest(scene, position, contents = []) {
        const chestGeometry = new THREE.BoxGeometry(0.6, 0.4, 0.4);
        const chestMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
        const chest = new THREE.Mesh(chestGeometry, chestMaterial);
        
        chest.position.set(position.x, 0.2, position.z);
        chest.castShadow = true;
        chest.receiveShadow = true;
        
        // Add user data for interaction
        chest.userData = {
            interactable: true,
            type: 'chest',
            contents: contents,
            opened: false,
            interactionText: 'Press E to open chest'
        };
        
        scene.add(chest);
        return chest;
    }
    
    createPressurePlate(scene, position, targetDoor) {
        const plateGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.05);
        const plateMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
        const plate = new THREE.Mesh(plateGeometry, plateMaterial);
        
        plate.position.set(position.x, 0.025, position.z);
        plate.receiveShadow = true;
        
        plate.userData = {
            interactable: true,
            type: 'pressure_plate',
            target: targetDoor,
            activated: false
        };
        
        scene.add(plate);
        return plate;
    }
    
    createLever(scene, position, targetDoor) {
        const baseGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.5);
        const leverGeometry = new THREE.BoxGeometry(0.05, 0.3, 0.05);
        
        const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
        const leverMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
        
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        const lever = new THREE.Mesh(leverGeometry, leverMaterial);
        
        base.position.set(position.x, 0.25, position.z);
        lever.position.set(0, 0.4, 0);
        
        base.add(lever);
        base.castShadow = true;
        base.receiveShadow = true;
        
        base.userData = {
            interactable: true,
            type: 'lever',
            target: targetDoor,
            activated: false,
            interactionText: 'Press E to pull lever'
        };
        
        scene.add(base);
        return base;
    }
    
    useItem(itemType, player) {
        const itemConfig = this.itemTypes[itemType];
        if (!itemConfig) return false;
        
        switch (itemConfig.category) {
            case 'consumable':
                return this.useConsumable(itemConfig, player);
            case 'tool':
                return this.useTool(itemConfig, player);
            default:
                console.log(`${itemConfig.name} cannot be used directly`);
                return false;
        }
    }
    
    useConsumable(itemConfig, player) {
        switch (itemConfig.effect) {
            case 'heal':
                player.heal(itemConfig.value);
                console.log(`Healed for ${itemConfig.value} health`);
                return true;
            case 'speed_boost':
                // TODO: Implement temporary speed boost
                console.log('Speed boost activated!');
                return true;
            default:
                return false;
        }
    }
    
    useTool(itemConfig, player) {
        switch (itemConfig.name) {
            case 'Flashlight':
                // Toggle flashlight (already handled in player)
                console.log('Flashlight toggled');
                return false; // Don't consume
            case 'Crowbar':
                // Can force open certain doors
                console.log('Crowbar ready to use');
                return false; // Don't consume
            default:
                return false;
        }
    }
    
    getItemConfig(itemType) {
        return this.itemTypes[itemType];
    }
    
    getRandomLoot() {
        const lootTable = [
            { type: 'coin', weight: 0.4 },
            { type: 'health_potion', weight: 0.3 },
            { type: 'gem', weight: 0.2 },
            { type: 'energy_drink', weight: 0.1 }
        ];
        
        const random = Math.random();
        let cumulativeWeight = 0;
        
        for (const loot of lootTable) {
            cumulativeWeight += loot.weight;
            if (random <= cumulativeWeight) {
                return loot.type;
            }
        }
        
        return 'coin';
    }
}