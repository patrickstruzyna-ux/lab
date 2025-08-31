# Settings System Documentation

## Overview
The game now includes a comprehensive settings system that allows players to customize their gaming experience. The settings are automatically saved to localStorage and persist between sessions.

## How to Access Settings
- Click the **"Settings"** button in the main menu
- The settings menu can be accessed at any time from the main menu
- Settings are organized into logical categories for easy navigation

## Settings Categories

### 1. Controls
Configure movement and mouse sensitivity settings:

- **Mouse Sensitivity**: Adjust how fast the camera responds to mouse movement
  - Range: 0.0001 to 0.01
  - Default: 0.002
  - Lower values = slower camera movement
  - Higher values = faster camera movement

- **Invert Mouse Y-Axis**: Reverse vertical mouse movement
  - Default: Disabled
  - When enabled: Moving mouse up looks down, moving mouse down looks up

- **Walk Speed**: How fast the player moves normally
  - Range: 1 to 6 units per second
  - Default: 3.0

- **Run Speed**: How fast the player moves while holding Shift
  - Range: 3 to 10 units per second
  - Default: 5.0

- **Jump Height**: How high the player can jump
  - Range: 2 to 8 units
  - Default: 5.0

### 2. Audio
Control all game audio settings:

- **Master Volume**: Controls overall game volume
  - Range: 0% to 100%
  - Default: 80%
  - Affects all game audio

- **Music Volume**: Controls background music volume
  - Range: 0% to 100%
  - Default: 70%
  - Independent of sound effects

- **Sound Effects Volume**: Controls game sound effects
  - Range: 0% to 100%
  - Default: 80%
  - Includes footsteps, interactions, UI sounds

- **Mute All Audio**: Completely disable all game audio
  - Default: Disabled
  - Quick way to silence the game

### 3. Graphics
Optimize visual quality and performance:

- **Graphics Quality**: Overall rendering quality
  - Options: Low, Medium, High, Ultra
  - Default: Medium
  - Affects pixel ratio and rendering detail

- **Shadow Quality**: Quality of shadow rendering
  - Options: Low (disabled), Medium, High, Ultra
  - Default: Medium
  - Higher settings provide better shadows but may impact performance

- **Render Distance**: How far objects are visible
  - Range: 20 to 100 units
  - Default: 50
  - Shorter distances improve performance

- **Field of View**: Camera viewing angle
  - Range: 60° to 120°
  - Default: 75°
  - Higher values show more of the game world

### 4. Gameplay
Customize game behavior and difficulty:

- **Difficulty**: Game challenge level
  - Options: Easy, Normal, Hard
  - Default: Normal
  - Affects maze complexity and item availability

- **Auto Save**: Automatically save progress
  - Default: Enabled
  - Saves game state when exiting

- **Show FPS Counter**: Display frame rate
  - Default: Disabled
  - Useful for performance monitoring

- **Show Minimap**: Display navigation aid
  - Default: Enabled
  - Shows your position and maze layout

### 5. Interface
Customize the user interface:

- **HUD Scale**: Size of interface elements
  - Range: 50% to 200%
  - Default: 100%
  - Larger values make UI elements bigger

- **Show Crosshair**: Display center screen indicator
  - Default: Enabled
  - Helps with aiming and orientation

- **Crosshair Color**: Color of the crosshair
  - Default: White (#ffffff)
  - Click to open color picker

- **Font Size**: Text size throughout the game
  - Options: Small, Medium, Large
  - Default: Medium
  - Affects readability

## Settings Management

### Save and Apply
- Click **"Apply & Save"** to save current settings
- Settings are immediately applied and saved to localStorage
- Changes take effect immediately without restarting

### Reset to Defaults
- Click **"Reset to Defaults"** to restore original settings
- Confirmation dialog prevents accidental resets
- All categories reset simultaneously

### Export Settings
- Click **"Export Settings"** to download settings as JSON file
- Useful for backup or sharing configurations
- File named: `maze_escape_settings.json`

### Import Settings
- Click **"Import Settings"** to load settings from JSON file
- Select previously exported settings file
- Invalid files are rejected with error message

## Technical Implementation

### SettingsManager Class
- Handles all settings logic and persistence
- Automatic localStorage integration
- Real-time setting application
- Validation and error handling

### SettingsUI Class
- Provides intuitive tabbed interface
- Live setting updates
- Responsive design with hover effects
- Keyboard shortcuts (ESC to close)

### Integration Points
- **GameManager**: Mouse sensitivity, graphics settings
- **Player**: Movement speeds, jump height
- **AudioManager**: Volume controls, mute functionality
- **UI Elements**: HUD scaling, crosshair, FPS counter

## Performance Considerations

### Low-End Devices
Recommended settings for better performance:
- Graphics Quality: Low or Medium
- Shadow Quality: Low
- Render Distance: 20-30
- Turn off FPS counter when not needed

### High-End Devices
Optimal settings for best visual quality:
- Graphics Quality: High or Ultra
- Shadow Quality: High or Ultra
- Render Distance: 80-100
- Enable all visual enhancements

## Troubleshooting

### Settings Not Saving
- Check if localStorage is enabled in browser
- Clear browser cache if settings appear corrupted
- Try exporting/importing settings as backup

### Performance Issues
- Lower Graphics Quality setting
- Reduce Render Distance
- Disable shadows (set Shadow Quality to Low)
- Close other browser tabs

### Audio Problems
- Check Master Volume is not at 0%
- Ensure Mute All Audio is disabled
- Try different audio volume levels
- Refresh page if audio stops working

## Keyboard Shortcuts

While in game:
- **ESC**: Open/close pause menu (from game)
- **ESC**: Close settings menu (from settings)

While in settings:
- **ESC**: Close settings and return to previous screen
- **Tab**: Navigate between form elements
- **Enter**: Activate buttons and dropdowns

## Default Controls Reference

### Movement
- **W/A/S/D**: Move forward/left/backward/right
- **Shift**: Run (faster movement)
- **Space**: Jump
- **Mouse**: Look around (controlled by Mouse Sensitivity setting)

### Interaction
- **E**: Interact with objects
- **Tab**: Toggle inventory
- **M**: Toggle map
- **ESC**: Pause game

### Tips for Optimal Settings

1. **Start with defaults** and adjust gradually
2. **Test mouse sensitivity** in a quiet area first
3. **Balance graphics vs performance** based on your device
4. **Use audio settings** to create the right atmosphere
5. **Export settings** once you find your perfect configuration

The settings system is designed to enhance your gaming experience while maintaining optimal performance across different devices and preferences.