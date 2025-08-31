# 🎮 3D Maze Escape Game

A thrilling first-person 3D maze escape game built with Three.js featuring procedural maze generation, item collection, puzzle solving, and immersive 3D spatial audio.

![Game Screenshot](https://via.placeholder.com/800x400/1e3c72/ffffff?text=3D+Maze+Escape+Game)

## 🎯 Game Overview

Navigate through procedurally generated 3D mazes, collect items, solve puzzles, and find the exit while managing resources and avoiding obstacles. Each level features increasingly complex mazes with unique challenges.

### ✨ Key Features

- **🏗️ Procedural Maze Generation**: Every level features a unique maze generated using recursive backtracking algorithm
- **🎮 First-Person 3D Gameplay**: Immersive first-person perspective with smooth WASD movement and mouse look
- **⚙️ Comprehensive Settings System**: Customize controls, audio, graphics, and gameplay to your preferences
- **🗝️ Item Collection System**: Find keys, tools, consumables, and collectibles scattered throughout the maze
- **🧩 Puzzle Mechanics**: Unlock doors with keys, solve lever puzzles, and activate pressure plates
- **🔊 3D Spatial Audio**: Immersive audio experience with positional sound effects and ambient background music
- **🗺️ Real-time Minimap**: Track your progress and navigate with an interactive minimap
- **📊 Progressive Difficulty**: Maze size and complexity increase with each level
- **💾 Save/Load System**: Automatically saves progress using local storage
- **⚡ Performance Optimized**: Efficient rendering with frustum culling and object pooling

## 🎮 Controls

| Input | Action |
|-------|--------|
| **WASD** | Move around the maze |
| **Mouse** | Look around (first-person view) |
| **Shift** | Run (hold for increased speed) |
| **Space** | Jump |
| **E** | Interact with items, doors, and objects |
| **Tab** | Toggle inventory display |
| **M** | Toggle full map view |
| **ESC** | Pause game / Main menu |
| **1-4** | Use quick inventory slots |

## ⚙️ Settings System

The game features a comprehensive settings system accessible from the main menu. Customize your experience with:

### 🎮 Controls Settings
- **Mouse Sensitivity**: Adjust camera movement speed (0.0001 - 0.01)
- **Invert Mouse Y**: Reverse vertical mouse movement
- **Movement Speeds**: Customize walk, run, and jump speeds

### 🔊 Audio Settings  
- **Master Volume**: Overall game volume control
- **Music Volume**: Background music level
- **Sound Effects Volume**: Game audio effects level
- **Mute Audio**: Quick audio disable

### 🎨 Graphics Settings
- **Graphics Quality**: Low, Medium, High, Ultra
- **Shadow Quality**: Adjustable shadow rendering
- **Render Distance**: Control how far objects are visible
- **Field of View**: Camera viewing angle (60° - 120°)

### 🎯 Gameplay Settings
- **Difficulty**: Easy, Normal, Hard maze complexity
- **Auto Save**: Automatic progress saving
- **Show FPS**: Performance monitoring
- **Show Minimap**: Navigation aid toggle

### 🖥️ Interface Settings
- **HUD Scale**: Resize interface elements
- **Crosshair**: Show/hide and customize color
- **Font Size**: Adjust text readability

**Settings Features:**
- Auto-save to localStorage
- Export/Import settings as JSON
- Reset to defaults option
- Real-time application

See [SETTINGS_GUIDE.md](SETTINGS_GUIDE.md) for detailed documentation.

## 🎯 Game Objectives

1. **Navigate the Maze**: Use WASD keys to move through the 3D maze corridors
2. **Collect Items**: Pick up keys, tools, health potions, and valuable collectibles
3. **Solve Puzzles**: Use keys to unlock doors and activate mechanisms
4. **Find the Exit**: Locate the green exit marker to complete each level
5. **Manage Resources**: Monitor your health and use items strategically
6. **Progress Through Levels**: Complete increasingly challenging mazes

## 🗝️ Items & Gameplay Elements

### 🔑 Keys
- **Bronze Key** 🗝️ - Opens bronze doors
- **Silver Key** 🔑 - Opens silver doors  
- **Gold Key** 🗝️ - Opens gold doors
- **Master Key** 🔐 - Opens any door

### 🛠️ Tools
- **Flashlight** 🔦 - Illuminates dark areas
- **Rope** 🪢 - Useful for climbing puzzles
- **Crowbar** 🔧 - Force open locked containers

### 🧪 Consumables
- **Health Potion** 🧪 - Restores 50 health points
- **Energy Drink** ⚡ - Temporarily increases movement speed

### 💎 Collectibles
- **Gold Coin** 🪙 - Valuable treasure (10 points)
- **Precious Gem** 💎 - Rare collectible (50 points)
- **Ancient Artifact** 🏺 - Mysterious relic (100 points)

### 🗺️ Special Items
- **Map Fragment** 🗺️ - Reveals portions of the maze

## 🏗️ Technical Architecture

### Core Systems

- **GameManager**: Central game state management and scene coordination
- **MazeGenerator**: Procedural maze creation using recursive backtracking
- **Player**: First-person controller with physics and collision detection
- **ItemSystem**: Handles item spawning, collection, and inventory management
- **AudioManager**: 3D spatial audio with synthetic sound generation
- **UI System**: HUD, menus, and minimap rendering

### Technologies Used

- **Three.js**: 3D graphics rendering and scene management
- **Web Audio API**: 3D spatial audio and sound effects
- **HTML5 Canvas**: Minimap rendering and UI elements
- **LocalStorage**: Save game data persistence
- **Modern JavaScript**: ES6+ features and modular architecture

## 🚀 Setup Instructions

### Prerequisites
- Modern web browser with WebGL support
- Local web server (Python, Node.js, or any HTTP server)

### Installation

1. **Clone or Download** the game files:
   ```
   📁 3d-maze-escape/
   ├── index.html
   ├── README.md
   └── js/
       ├── GameManager.js
       ├── MazeGenerator.js
       ├── Player.js
       ├── ItemSystem.js
       ├── AudioManager.js
       └── main.js
   ```

2. **Start a Local Server**:
   ```bash
   # Using Python 3
   python -m http.server 8080
   
   # Using Python 2
   python -m SimpleHTTPServer 8080
   
   # Using Node.js (with serve package)
   npx serve -l 8080
   ```

3. **Open in Browser**:
   Navigate to `http://localhost:8080` in your web browser

4. **Start Playing**:
   Click anywhere on the page to initialize audio and begin your escape!

## 🎮 Gameplay Tips

### 🏃‍♂️ Movement Strategy
- **Walk vs Run**: Use running (Shift) for open areas, walk carefully near walls
- **Jump Timing**: Use jumping to overcome small obstacles or reach elevated areas
- **Mouse Sensitivity**: Adjust look speed by moving mouse at different speeds

### 🗝️ Item Management
- **Prioritize Keys**: Always pick up keys as they're essential for progression
- **Health Management**: Use health potions when health drops below 50%
- **Inventory Limits**: Manage your 12-slot inventory efficiently
- **Quick Slots**: Keep frequently used items in slots 1-4 for easy access

### 🧭 Navigation
- **Use the Minimap**: The minimap shows your position, walls, items, and the exit
- **Listen for Audio Cues**: Spatial audio helps locate nearby items and interactions
- **Mark Your Path**: Remember visited areas to avoid getting lost
- **Exit Strategy**: The exit marker is always green and visible on the minimap

### 🧩 Puzzle Solving
- **Door Colors**: Match key colors to door colors (bronze, silver, gold)
- **Lever Mechanics**: Some doors require lever activation instead of keys
- **Pressure Plates**: Step on pressure plates to open connected doors
- **Master Keys**: Save master keys for the most difficult doors

## 🔧 Performance Optimization

The game includes several optimizations for smooth gameplay:

- **Frustum Culling**: Only renders objects visible to the camera
- **Object Pooling**: Reuses item and effect objects to reduce garbage collection
- **Efficient Collision Detection**: Optimized wall collision using grid-based lookup
- **Audio Management**: Limits concurrent audio sources for better performance
- **Minimap Optimization**: Updates minimap at optimal intervals

## 🎵 Audio Features

### 3D Spatial Audio
- **Positional Sound**: Audio sources have 3D positions that affect volume and panning
- **Distance Attenuation**: Sounds get quieter with distance
- **Occlusion Simulation**: Basic sound muffling through walls
- **Environmental Audio**: Ambient sounds create atmosphere

### Sound Effects
- **Synthesized Audio**: All sounds are generated in real-time using Web Audio API
- **Interactive Feedback**: Audio cues for pickups, interactions, and events
- **Background Music**: Atmospheric ambient music loops
- **UI Audio**: Button hover and click sounds for better user experience

## 🏆 Level Progression

### Difficulty Scaling
- **Level 1**: 20x20 maze - Tutorial level with basic items
- **Level 2**: 25x25 maze - Introduction to key/door puzzles
- **Level 3**: 30x30 maze - Complex layouts with multiple keys
- **Level 4**: 35x35 maze - Advanced puzzles and obstacles
- **Level 5+**: Progressive difficulty with larger mazes and more challenges

### Completion Rewards
- **Time Tracking**: Monitor completion time for each level
- **Item Collection**: Track items collected and score earned
- **Progressive Unlocks**: New maze features unlock with progression

## 🐛 Troubleshooting

### Common Issues

**Audio Not Working**:
- Ensure browser allows audio autoplay
- Click anywhere on the page to activate audio context
- Check browser console for audio-related errors

**Performance Issues**:
- Close other browser tabs to free up memory
- Lower browser zoom level if framerate is low
- Check that WebGL is enabled in browser settings

**Controls Not Responding**:
- Click on the game area to focus the window
- Ensure pointer lock is activated (cursor should disappear)
- Check browser console for JavaScript errors

**Minimap Not Updating**:
- Verify that the game has fully loaded
- Check browser developer tools for rendering errors

### Browser Compatibility
- **Chrome**: Full support (recommended)
- **Firefox**: Full support
- **Safari**: Partial support (some audio features may be limited)
- **Edge**: Full support

## 📈 Development Features

### Save System
- **Automatic Saving**: Progress saves when switching between levels
- **Local Storage**: Uses browser local storage for persistence
- **Save Data**: Includes level, health, inventory, and settings

### Performance Monitoring
- **FPS Display**: Real-time framerate monitoring
- **Memory Usage**: Tracks performance metrics
- **Debug Console**: Comprehensive logging for development

## 🎓 Educational Value

This game demonstrates several important programming concepts:

- **Game Architecture**: Modular system design and component-based architecture
- **Procedural Generation**: Algorithm implementation for content creation
- **3D Graphics**: WebGL rendering, camera controls, and lighting
- **Physics Simulation**: Basic collision detection and movement physics
- **Audio Programming**: 3D spatial audio and sound synthesis
- **User Interface**: HUD design and responsive controls
- **Performance Optimization**: Efficient rendering and memory management

## 🤝 Contributing

This is an educational project demonstrating game development concepts. Potential improvements:

- Additional maze generation algorithms
- More complex puzzle mechanics
- Enhanced graphics and shaders
- Multiplayer capabilities
- Level editor functionality
- Mobile device support

## 📄 License

This project is provided for educational and demonstration purposes. Feel free to use, modify, and learn from the code.

## 🎉 Credits

Developed using:
- **Three.js** - 3D graphics library
- **Web Audio API** - Spatial audio capabilities
- **HTML5 Canvas** - 2D graphics for UI elements

---

**Ready to Escape? Start your maze adventure now!** 🏃‍♂️💨

*Navigate wisely, collect strategically, and find your way to freedom!*