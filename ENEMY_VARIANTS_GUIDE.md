# Enemy Variants and Large Maze Implementation Guide

## Overview
This document describes the implementation of multiple enemy variants and quadrupled maze sizes in the 3D Maze Escape Game.

## Enemy Variants

### 1. GUARD (Standard Enemy)
- **Appearance**: Red cylindrical body with red glowing eyes
- **Size**: Standard (1.0x scale)
- **Health**: 100 HP
- **Speed**: 1.5 units/second
- **Attack**: 20 damage, 1.5 range, 2 second cooldown
- **Detection**: 5.0 unit range
- **Behavior**: Standard patrol patterns
- **Spawn Weight**: 40% (most common)

### 2. SCOUT (Fast Reconnaissance)
- **Appearance**: Green, smaller body (0.7x scale) with green glowing eyes
- **Size**: Small and agile
- **Health**: 60 HP (lower than Guard)
- **Speed**: 2.5 units/second (fastest)
- **Attack**: 15 damage, 1.2 range, 1.5 second cooldown
- **Detection**: 7.0 unit range (highest detection)
- **Behavior**: Fast patrol with quick pathfinding
- **Spawn Weight**: 30%
- **Special**: Speed trail visual effect

### 3. HEAVY (Tank Unit)
- **Appearance**: Purple, large body (1.4x scale) with purple glowing eyes
- **Size**: Largest enemy type
- **Health**: 200 HP (highest)
- **Speed**: 0.8 units/second (slowest)
- **Attack**: 35 damage (highest), 2.0 range (longest), 3 second cooldown
- **Detection**: 4.0 unit range (shortest)
- **Behavior**: Slow but methodical guarding
- **Spawn Weight**: 20%
- **Special**: Armor plating visual effect

### 4. STALKER (Stealth Unit)
- **Appearance**: Dark gray, tall body (1.2x height) with orange glowing eyes
- **Size**: Tall and menacing
- **Health**: 80 HP
- **Speed**: 2.0 units/second
- **Attack**: 25 damage, 1.8 range, 1.8 second cooldown
- **Detection**: 6.0 unit range
- **Behavior**: Stealth-based hunting patterns
- **Spawn Weight**: 10% (rarest)
- **Special**: Stealth shimmer effect, can enter stealth state

## Maze Size Changes

### Previous Sizes
- Level 1: 20x20 grid
- Level 2: 25x25 grid
- Level 3: 30x30 grid
- Level 4: 35x35 grid
- Level 5: 40x40 grid
- Maximum: 50x50 grid

### New Quadrupled Sizes
- Level 1: 80x80 grid (4x larger)
- Level 2: 100x100 grid
- Level 3: 120x120 grid
- Level 4: 140x140 grid
- Level 5: 160x160 grid
- Maximum: 200x200 grid (4x larger)

### Scaling Formula
```javascript
const baseMazeSize = Math.min(80 + (levelNumber - 1) * 20, 200);
```

## Enemy Spawn System Updates

### Dynamic Scaling
- **Base Count**: Scales with maze area (area/400 + 20 base enemies)
- **Maximum Enemies**: Increased from 8 to 64 for larger mazes
- **Spawn Distribution**: Weighted random selection based on enemy type
- **Position Selection**: Uses existing item spawn positions for strategic placement

### Spawn Calculation
```javascript
const mazeArea = width * height;
const baseEnemyCount = Math.min(
    Math.floor(spawnPositions.length * 0.3),
    Math.floor(mazeArea / 400) + 20
);
const numEnemies = Math.min(baseEnemyCount, 64);
```

## Technical Implementation

### New Data Structures
- **Enemy Types Definition**: Complete specification for each enemy variant
- **Material System**: Individual materials for each enemy type with unique colors
- **Geometry System**: Multiple geometries (standard, small, large, tall)
- **Eye Materials**: Unique eye colors for each enemy type
- **Scaling System**: Dynamic scaling based on enemy type

### Performance Considerations
- **Object Pooling**: Reuses geometries and materials across enemies
- **Efficient Spawning**: Distributed spawn positions prevent clustering
- **Scalable AI**: Pathfinding cooldowns adjusted per enemy type
- **Memory Management**: Proper cleanup of enemy objects

## Gameplay Impact

### Increased Challenge
- **Variety**: Four distinct enemy types with unique behaviors
- **Scale**: Massive mazes require strategic navigation
- **Difficulty**: More enemies with varied threat levels
- **Exploration**: Larger areas encourage thorough exploration

### Strategic Elements
- **Enemy Recognition**: Visual identification of threat types
- **Tactical Movement**: Different strategies needed for different enemies
- **Resource Management**: Longer gameplay sessions in larger mazes
- **Discovery**: More areas to explore and secrets to find

## Testing Recommendations

1. **Performance Testing**: Verify smooth performance with 64 enemies in 200x200 maze
2. **Gameplay Balance**: Ensure enemy distribution feels fair and challenging
3. **Visual Clarity**: Confirm enemy types are easily distinguishable
4. **AI Behavior**: Test that different enemy types behave as intended
5. **Maze Generation**: Verify larger mazes generate properly with all features

## Future Enhancements

### Potential Additions
- **Special Abilities**: Implement actual special abilities for each enemy type
- **Boss Enemies**: Large, unique enemies for higher levels
- **Pack Behavior**: Coordinated enemy group tactics
- **Environmental Interactions**: Enemies that can manipulate maze elements
- **Difficulty Modifiers**: Player-selectable enemy density and types