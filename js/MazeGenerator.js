class MazeGenerator {
    constructor() {
        this.width = 0;
        this.height = 0;
        this.cells = [];
        this.startPosition = { x: 1, z: 1 };
        this.exitPosition = { x: 1, z: 1 };
        this.roomProbability = 0.15; // 15% chance for rooms
    }
    
    generate(width, height) {
        console.log(`Generating maze: ${width}x${height}`);
        
        this.width = width;
        this.height = height;
        this.cells = [];
        
        // Initialize maze filled with walls
        for (let x = 0; x < width; x++) {
            this.cells[x] = [];
            for (let z = 0; z < height; z++) {
                this.cells[x][z] = 1; // 1 = wall, 0 = empty
            }
        }
        
        // Generate maze using recursive backtracking
        this.recursiveBacktrack();
        
        // Set start and exit positions
        this.setStartAndExit();
        
        // Add some rooms for variety
        this.addRooms();
        
        console.log('Maze generation complete');
        
        return {
            width: this.width,
            height: this.height,
            cells: this.cells,
            startPosition: this.startPosition,
            exitPosition: this.exitPosition
        };
    }
    
    recursiveBacktrack() {
        const stack = [];
        
        // Start from position (1, 1) - always odd coordinates for proper maze
        const startX = 1;
        const startZ = 1;
        
        this.cells[startX][startZ] = 0; // Mark as path
        this.widenPath(startX, startZ); // Make starting area wider
        stack.push({ x: startX, z: startZ });
        
        while (stack.length > 0) {
            const current = stack[stack.length - 1];
            const neighbors = this.getUnvisitedNeighbors(current.x, current.z);
            
            if (neighbors.length > 0) {
                // Choose random neighbor
                const next = neighbors[Math.floor(Math.random() * neighbors.length)];
                
                // Remove wall between current and next
                const wallX = current.x + (next.x - current.x) / 2;
                const wallZ = current.z + (next.z - current.z) / 2;
                
                this.cells[wallX][wallZ] = 0;
                this.cells[next.x][next.z] = 0;
                
                // Widen the corridor for better movement
                this.widenPath(wallX, wallZ);
                this.widenPath(next.x, next.z);
                
                stack.push(next);
            } else {
                stack.pop();
            }
        }
    }
    
    // Helper method to widen paths for better navigation
    widenPath(x, z) {
        const directions = [
            { dx: 1, dz: 0 },
            { dx: -1, dz: 0 },
            { dx: 0, dz: 1 },
            { dx: 0, dz: -1 }
        ];
        
        // Randomly widen in 1-2 directions to create more spacious corridors
        const numDirections = Math.random() < 0.6 ? 1 : 2;
        const shuffledDirections = directions.sort(() => Math.random() - 0.5);
        
        for (let i = 0; i < numDirections; i++) {
            const dir = shuffledDirections[i];
            const newX = x + dir.dx;
            const newZ = z + dir.dz;
            
            if (this.isValidCell(newX, newZ)) {
                this.cells[newX][newZ] = 0;
            }
        }
    }
    
    getUnvisitedNeighbors(x, z) {
        const neighbors = [];
        const directions = [
            { dx: 0, dz: 2 },  // North
            { dx: 2, dz: 0 },  // East
            { dx: 0, dz: -2 }, // South
            { dx: -2, dz: 0 }  // West
        ];
        
        for (const dir of directions) {
            const newX = x + dir.dx;
            const newZ = z + dir.dz;
            
            if (this.isValidCell(newX, newZ) && this.cells[newX][newZ] === 1) {
                neighbors.push({ x: newX, z: newZ });
            }
        }
        
        return neighbors;
    }
    
    isValidCell(x, z) {
        return x >= 0 && x < this.width && z >= 0 && z < this.height;
    }
    
    setStartAndExit() {
        // Find all empty cells on the edges for potential start/exit points
        const edgeCells = [];
        
        // Top and bottom edges
        for (let x = 1; x < this.width - 1; x++) {
            if (this.cells[x][1] === 0) {
                edgeCells.push({ x, z: 1, edge: 'top' });
            }
            if (this.cells[x][this.height - 2] === 0) {
                edgeCells.push({ x, z: this.height - 2, edge: 'bottom' });
            }
        }
        
        // Left and right edges
        for (let z = 1; z < this.height - 1; z++) {
            if (this.cells[1][z] === 0) {
                edgeCells.push({ x: 1, z, edge: 'left' });
            }
            if (this.cells[this.width - 2][z] === 0) {
                edgeCells.push({ x: this.width - 2, z, edge: 'right' });
            }
        }
        
        if (edgeCells.length >= 2) {
            // Choose random start and exit from different edges if possible
            const start = edgeCells[Math.floor(Math.random() * edgeCells.length)];
            const remainingCells = edgeCells.filter(cell => 
                cell.edge !== start.edge || 
                Math.abs(cell.x - start.x) + Math.abs(cell.z - start.z) > 5
            );
            
            const exit = remainingCells.length > 0 ? 
                remainingCells[Math.floor(Math.random() * remainingCells.length)] :
                edgeCells[Math.floor(Math.random() * edgeCells.length)];
            
            this.startPosition = { x: start.x + 0.5, z: start.z + 0.5 };
            this.exitPosition = { x: exit.x + 0.5, z: exit.z + 0.5 };
        } else {
            // Fallback to default positions
            this.startPosition = { x: 1.5, z: 1.5 };
            this.exitPosition = { x: this.width - 1.5, z: this.height - 1.5 };
        }
        
        console.log(`Start: (${this.startPosition.x}, ${this.startPosition.z})`);
        console.log(`Exit: (${this.exitPosition.x}, ${this.exitPosition.z})`);
    }
    
    addRooms() {
        const roomCount = Math.floor((this.width * this.height) * this.roomProbability / 100);
        
        for (let i = 0; i < roomCount; i++) {
            this.addRandomRoom();
        }
    }
    
    addRandomRoom() {
        const roomSize = Math.floor(Math.random() * 4) + 3; // 3-6 size rooms (larger)
        const roomX = Math.floor(Math.random() * (this.width - roomSize - 2)) + 1;
        const roomZ = Math.floor(Math.random() * (this.height - roomSize - 2)) + 1;
        
        // Check if area is suitable for a room (has some walls to remove)
        let wallCount = 0;
        for (let x = roomX; x < roomX + roomSize; x++) {
            for (let z = roomZ; z < roomZ + roomSize; z++) {
                if (this.cells[x][z] === 1) wallCount++;
            }
        }
        
        // Only create room if there are enough walls to make it worthwhile
        if (wallCount >= roomSize * roomSize * 0.4) {
            for (let x = roomX; x < roomX + roomSize; x++) {
                for (let z = roomZ; z < roomZ + roomSize; z++) {
                    if (this.isValidCell(x, z)) {
                        this.cells[x][z] = 0;
                    }
                }
            }
            
            // Ensure room is connected to maze with wider connections
            this.connectRoomToMaze(roomX, roomZ, roomSize);
        }
    }
    
    connectRoomToMaze(roomX, roomZ, roomSize) {
        const connectionPoints = [
            { x: roomX - 1, z: roomZ + Math.floor(roomSize / 2) }, // Left
            { x: roomX + roomSize, z: roomZ + Math.floor(roomSize / 2) }, // Right
            { x: roomX + Math.floor(roomSize / 2), z: roomZ - 1 }, // Top
            { x: roomX + Math.floor(roomSize / 2), z: roomZ + roomSize } // Bottom
        ];
        
        for (const point of connectionPoints) {
            if (this.isValidCell(point.x, point.z) && this.cells[point.x][point.z] === 0) {
                // Already connected
                return;
            }
        }
        
        // Force connection by removing walls and create wider doorways
        const validConnections = connectionPoints.filter(point => 
            this.isValidCell(point.x, point.z)
        );
        
        if (validConnections.length > 0) {
            const connection = validConnections[Math.floor(Math.random() * validConnections.length)];
            this.cells[connection.x][connection.z] = 0;
            
            // Create wider doorway
            const doorwayDirections = [
                { dx: 1, dz: 0 },
                { dx: -1, dz: 0 },
                { dx: 0, dz: 1 },
                { dx: 0, dz: -1 }
            ];
            
            doorwayDirections.forEach(dir => {
                const wideX = connection.x + dir.dx;
                const wideZ = connection.z + dir.dz;
                if (this.isValidCell(wideX, wideZ)) {
                    this.cells[wideX][wideZ] = 0;
                }
            });
        }
    }
    
    getStartPosition() {
        return this.startPosition;
    }
    
    getExitPosition() {
        return this.exitPosition;
    }
    
    isWallAt(x, z) {
        const gridX = Math.floor(x);
        const gridZ = Math.floor(z);
        
        if (!this.isValidCell(gridX, gridZ)) {
            return true; // Treat out-of-bounds as walls
        }
        
        return this.cells[gridX][gridZ] === 1;
    }
    
    getEmptyPositions() {
        const positions = [];
        
        for (let x = 0; x < this.width; x++) {
            for (let z = 0; z < this.height; z++) {
                if (this.cells[x][z] === 0) {
                    positions.push({ x: x + 0.5, z: z + 0.5 });
                }
            }
        }
        
        return positions;
    }
    
    getRandomEmptyPosition() {
        const emptyPositions = this.getEmptyPositions();
        
        if (emptyPositions.length === 0) {
            return this.startPosition;
        }
        
        return emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
    }
    
    // Get positions suitable for item spawning (not too close to start/exit)
    getItemSpawnPositions() {
        const emptyPositions = this.getEmptyPositions();
        const minDistanceFromStartExit = 3;
        
        return emptyPositions.filter(pos => {
            const distToStart = Math.sqrt(
                Math.pow(pos.x - this.startPosition.x, 2) + 
                Math.pow(pos.z - this.startPosition.z, 2)
            );
            const distToExit = Math.sqrt(
                Math.pow(pos.x - this.exitPosition.x, 2) + 
                Math.pow(pos.z - this.exitPosition.z, 2)
            );
            
            return distToStart >= minDistanceFromStartExit && 
                   distToExit >= minDistanceFromStartExit;
        });
    }
    
    // Check if there's a clear path between two points (simple line-of-sight)
    hasLineOfSight(x1, z1, x2, z2) {
        const dx = Math.abs(x2 - x1);
        const dz = Math.abs(z2 - z1);
        const steps = Math.max(dx, dz) * 2; // More steps for accuracy
        
        if (steps === 0) return true;
        
        const stepX = (x2 - x1) / steps;
        const stepZ = (z2 - z1) / steps;
        
        for (let i = 0; i <= steps; i++) {
            const x = x1 + stepX * i;
            const z = z1 + stepZ * i;
            
            if (this.isWallAt(x, z)) {
                return false;
            }
        }
        
        return true;
    }
}