# Stickman Adventure - Complete Mobile Game

A fully-featured, production-ready stickman adventure game built with pure HTML, CSS, and JavaScript. No frameworks, no libraries - just vanilla web technologies optimized for mobile browsers.

## 🎮 Game Features

### Complete Gameplay
- **3 Full Levels**: Dark Forest, Crimson Caves, and Void Castle
- **5 Enemy Types**: Melee, Ranged, Flying, Heavy enemies with unique AI
- **Epic Boss Fights**: Multi-phase boss battles with special attacks
- **Smooth Combat**: 3-hit combo system with animations
- **Advanced Movement**: Walk, run, jump, double jump, slide, and dash
- **Progression System**: XP, level ups, coin collection, and upgrades
- **Special Abilities**: Unlockable dash and special attacks
- **Achievement System**: 10+ achievements to unlock
- **Level Star Rating**: Earn up to 3 stars per level

### Player Abilities
- **Movement**: Responsive left/right movement with acceleration
- **Jumping**: Jump and double-jump mechanics
- **Combat**: Attack with 3-hit combo system (1x, 1.2x, 1.5x damage multipliers)
- **Sliding**: Slide under obstacles at high speed
- **Dashing**: Quick invincible dash (unlockable)
- **Special Attack**: Area-of-effect attack (unlockable)
- **Health System**: HP with damage, healing, and invincibility frames

### Enemy Types
1. **Melee Enemy**: Basic enemy that chases and attacks
2. **Ranged Enemy**: Shoots projectiles, maintains distance
3. **Flying Enemy**: Aerial enemy that swoops down to attack
4. **Heavy Enemy**: Slow but high health and damage
5. **Boss**: Multi-phase boss with charge, smash, projectile, and summon attacks

### Progression & Customization
- **8 Unlockable Skins**: Default, Red, Blue, Green, Purple, Gold, Shadow, Rainbow
- **5 Upgradeable Stats**: Max Health, Attack Damage, Move Speed, Jump Power, Defense
- **3 Special Abilities**: Dash, Special Attack, Shield
- **Save System**: All progress automatically saved to localStorage
- **Level Completion**: Track stars, best times, and completion status

### Level Design
Each level features:
- Multiple platform layouts
- Strategic enemy placement
- Hazards (spikes, lava pits)
- Collectibles (coins, health pickups, stars)
- Checkpoints for respawning
- Story dialogue

### Polish & Effects
- **Particle System**: Jump dust, attack slashes, hit impacts, explosions, coin collect, star collect, healing, death effects
- **Screen Shake**: Dynamic camera shake for impacts
- **Sound Effects**: Web Audio API generated sounds for all actions
- **Smooth Animations**: 60 FPS gameplay with requestAnimationFrame
- **Camera System**: Smooth following camera with boundaries
- **UI Animations**: Transitions, fades, and hover effects

## 🎯 Controls

### Desktop (Keyboard)
- **Arrow Keys / WASD**: Move left/right, jump
- **Space**: Jump
- **J / Z**: Attack
- **K / X**: Special ability
- **P / ESC**: Pause

### Mobile (Touch)
- **Virtual D-Pad**: Movement controls (left, right, up, down)
- **Jump Button**: Jump (tap again in air for double jump)
- **Attack Button**: Attack
- **Special Button**: Use special ability
- **Swipe Gestures**: Swipe up to jump, swipe down to slide

## 📱 Mobile Optimization

### Responsive Design
- Works in portrait and landscape modes
- Responsive from 320px to 1920px+ screens
- Touch-optimized UI elements (44px minimum touch targets)
- Adaptive layouts for all screen sizes

### Performance
- 60 FPS gameplay on modern mobile devices
- Optimized rendering with canvas
- Efficient collision detection
- Particle system with performance controls
- Settings to disable particles/effects for low-end devices

### Touch Controls
- Large, easy-to-press virtual buttons
- Visual feedback on button presses
- Haptic feedback (vibration) support
- Swipe gesture recognition
- No accidental inputs

## 🏗️ Architecture

### File Structure
```
stickman-adventure/
├── index.html              # Main HTML file with UI structure
├── css/
│   ├── styles.css          # Core styles and components
│   ├── animations.css      # Animation keyframes and effects
│   ├── ui.css              # UI-specific styles
│   └── responsive.css      # Responsive breakpoints
├── js/
│   ├── game.js             # Main game loop and state management
│   ├── player.js           # Player class with movement and combat
│   ├── enemies.js          # Enemy classes and AI
│   ├── boss.js             # Boss fight mechanics
│   ├── levels.js           # Level data and rendering
│   ├── controls.js         # Input handling (keyboard/touch)
│   ├── collision.js        # Collision detection system
│   ├── particles.js        # Particle effects system
│   ├── audio.js            # Web Audio API sound generation
│   ├── storage.js          # localStorage save/load system
│   ├── ui.js               # UI management and screens
│   └── utils.js            # Helper functions
└── docs/
    └── README.md           # This file
```

### Module System
The game uses ES6 modules for clean code organization:
- Each module exports its public API
- Imports are used for dependencies
- No global variables (except the Game instance)

## 🎨 Game Systems

### 1. Game Loop (`game.js`)
- Main update/render loop using requestAnimationFrame
- State management (menu, playing, paused, gameover, victory)
- Camera system with smooth following
- Screen shake effects
- FPS monitoring and display

### 2. Player System (`player.js`)
- Physics-based movement with gravity and friction
- State machine (idle, walk, run, jump, fall, attack, slide, hurt, dead)
- Animation system
- Health and damage system
- XP and leveling
- Combo counter
- Invincibility frames

### 3. Enemy System (`enemies.js`)
- Base Enemy class with shared behavior
- AI state machine (patrol, chase, attack, retreat)
- Different enemy types with unique behaviors
- Ranged enemies with projectile system
- Flying enemies with swoop attacks
- Heavy enemies with ground smash

### 4. Boss System (`boss.js`)
- Multi-phase combat (3 phases at 100%, 66%, 33% health)
- 4 attack patterns: charge, smash, projectile barrage, summon minions
- Progressive difficulty increase per phase
- Invincibility during phase transitions
- Epic visual effects

### 5. Level System (`levels.js`)
- Level class with platforms, enemies, hazards, collectibles
- 3 complete levels with unique layouts
- Platform collision system
- Hazard types (spikes, lava)
- Collectible types (coins, health, stars)
- Checkpoint system
- Story dialogue per level

### 6. Collision System (`collision.js`)
- AABB collision detection
- Platform collision with side detection
- Continuous collision detection (sweep test)
- Ray casting for line of sight
- Spatial hashing for optimization
- Helper functions for various collision types

### 7. Particle System (`particles.js`)
- Particle class with physics
- 15+ particle effect types
- Performance-optimized rendering
- Settings to enable/disable
- Various particle shapes (circle, square, star)

### 8. Audio System (`audio.js`)
- Web Audio API for dynamic sound generation
- 15+ sound effects using oscillators
- Volume controls
- Enable/disable settings
- Context resume for browser autoplay policies

### 9. Storage System (`storage.js`)
- localStorage-based save system
- Player progress (level, XP, coins, stars)
- Level completion data
- Unlocked content (skins, abilities)
- Upgrades tracking
- Achievements
- Settings
- Stats tracking
- Import/export functionality

### 10. UI System (`ui.js`)
- Screen management
- HUD updates (health, XP, coins, stars)
- Boss health bar
- Shop system with tabs (skins, upgrades, abilities)
- Level select with progress display
- Achievements grid
- Settings panel
- Notifications system
- Victory/game over screens

### 11. Controls System (`controls.js`)
- Unified input handling
- Keyboard support with key mapping
- Touch controls (virtual buttons, D-pad)
- Swipe gesture detection
- Event callbacks
- Vibration support
- Device detection (touch vs. keyboard)

### 12. Utilities (`utils.js`)
- Math helpers (random, clamp, lerp, distance)
- Vector operations
- Easing functions
- Formatting functions (time, numbers)
- Collision helpers
- Device detection

## 🎯 Game Progression

### Level 1: Dark Forest
- **Difficulty**: Easy
- **Enemies**: 8 (mix of melee, ranged, flying)
- **Hazards**: Spike traps
- **Objective**: Learn controls, defeat enemies, reach the exit

### Level 2: Crimson Caves
- **Difficulty**: Medium
- **Enemies**: 15 (all types including heavy)
- **Hazards**: Spikes and lava pits
- **Objective**: Navigate complex terrain, defeat more enemies

### Level 3: Void Castle
- **Difficulty**: Hard
- **Enemies**: 6 + Boss
- **Hazards**: Various spike traps
- **Objective**: Defeat the Void Master boss and complete the game

### Star Rating System
Each level can earn up to 3 stars:
- ⭐ Collect the hidden star in the level
- ⭐ Complete within time limit
- ⭐ Complete with >75% health remaining

### Unlockables

**Skins** (purchased with coins):
- Default (Free)
- Red Warrior (100 coins)
- Blue Knight (150 coins)
- Green Ranger (200 coins)
- Purple Mage (250 coins)
- Golden Hero (500 coins)
- Shadow Ninja (750 coins)
- Rainbow Legend (1000 coins)

**Upgrades** (purchased with coins):
- Max Health: +20 HP per upgrade
- Attack Damage: +5 damage per upgrade
- Move Speed: +1 speed per upgrade
- Jump Power: +2 power per upgrade
- Defense: +2 defense per upgrade

**Abilities** (purchased with coins):
- Dash (300 coins): Quick dash with invincibility
- Special Attack (500 coins): Area-of-effect attack
- Shield (400 coins): Temporary invincibility

### Achievements
- First Blood: Defeat your first enemy
- Coin Collector: Collect 100 coins
- Untouchable: Complete a level without damage
- Speed Runner: Complete level 1 in under 3 minutes
- Combo Master: Perform a 10-hit combo
- Star Collector: Get all 3 stars in every level
- Boss Slayer: Defeat the final boss
- Fashionista: Unlock all skins
- Wealthy: Accumulate 1000 coins
- Survivor: Complete all levels

## 🚀 Getting Started

### Installation
1. Download or clone the repository
2. No build process needed - it's pure HTML/CSS/JS!
3. Open `index.html` in a modern web browser
4. Or deploy to any static web hosting

### Hosting Options
- **GitHub Pages**: Push to a repo and enable Pages
- **Netlify**: Drag and drop the folder
- **Vercel**: Deploy with zero configuration
- **Any static host**: Upload the files

### Browser Compatibility
- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support (iOS 13+)
- Mobile browsers: ✅ Optimized for mobile

### Requirements
- Modern web browser with ES6 module support
- Canvas API support
- Web Audio API support (for sound)
- localStorage support (for saving)

## 🎮 How to Play

### Objective
Retrieve the stolen artifacts by completing all 3 levels and defeating the final boss.

### Tips for Success
1. **Learn enemy patterns**: Each enemy type has unique behavior
2. **Collect coins**: Used to buy upgrades and abilities
3. **Find stars**: Hidden stars earn you extra rating
4. **Use checkpoints**: Activate checkpoints to respawn there
5. **Upgrade wisely**: Focus on health and damage first
6. **Master combos**: 3-hit combos deal more damage
7. **Time your jumps**: Double jump to reach high platforms
8. **Avoid hazards**: Spikes and lava deal heavy damage
9. **Conserve health**: Health pickups are limited
10. **Boss strategies**: Learn boss attack patterns and dodge

## 🛠️ Development

### Code Quality
- Clean, readable code with comments
- Modular architecture with ES6 classes
- No external dependencies
- Consistent naming conventions
- DRY principles applied

### Performance Optimizations
- RequestAnimationFrame for smooth 60 FPS
- Canvas rendering optimizations
- Collision detection optimization with spatial hashing
- Particle pooling and culling
- Efficient update loops
- Settings to disable effects

### Future Enhancements (Optional)
- More levels and worlds
- Additional enemy types
- More boss fights
- Multiplayer/co-op mode
- Leaderboards
- Daily challenges
- More skins and customization
- Power-ups and items
- Mobile app wrapper (Cordova/Capacitor)

## 📊 Technical Specifications

### Performance Targets
- **FPS**: 60 FPS on modern devices
- **Load Time**: < 2 seconds
- **File Size**: < 100KB (HTML/CSS/JS combined)
- **Memory**: < 50MB RAM usage

### Browser Support
- **Chrome**: 90+
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+
- **Mobile Safari**: iOS 13+
- **Mobile Chrome**: Android 8+

### Canvas Rendering
- Resolution: Responsive (matches viewport)
- Image smoothing: Disabled for pixel-perfect rendering
- Context: 2D rendering context
- Double buffering: Automatic via browser

### Save System
- Storage: localStorage
- Size limit: 5MB (typical browser limit)
- Auto-save: On every important action
- Export/import: Base64 encoded JSON

## 🎨 Customization

### Changing Colors
Edit CSS custom properties in `styles.css`:
```css
:root {
    --primary-color: #00d4ff;    /* Main accent color */
    --secondary-color: #ff00ff;   /* Secondary accent */
    --success-color: #00ff88;     /* Success messages */
    --danger-color: #ff4444;      /* Danger/health */
    --warning-color: #ffaa00;     /* Warnings/coins */
}
```

### Adding Levels
Edit `levels.js` and add a new level:
```javascript
setupLevel4() {
    // Add platforms
    this.platforms.push({ x: 0, y: 550, width: 500, height: 50, type: 'ground' });
    
    // Add enemies
    this.enemies.push(createEnemy('melee', 300, 500));
    
    // Add collectibles
    this.addCoins(150, 420, 5);
}
```

### Adding Skins
Edit the skins array in `ui.js`:
```javascript
{ id: 'new_skin', name: 'New Skin', price: 300, icon: '🎭' }
```

## 📜 License

This is a demonstration project. Feel free to learn from it, modify it, and use it for educational purposes.

## 🤝 Credits

**Developed by**: AI Assistant (Claude)
**Built with**: Pure HTML, CSS, and JavaScript
**No libraries or frameworks used**

## 🎉 Acknowledgments

This game demonstrates:
- Modern vanilla JavaScript techniques
- ES6 module system
- Canvas API for 2D rendering
- Web Audio API for sound
- localStorage for persistence
- Responsive CSS Grid and Flexbox
- Mobile-first design principles
- Game development patterns
- State management
- Entity-Component systems

Perfect for learning game development with web technologies!

## 📞 Support

For issues, questions, or suggestions:
1. Check the browser console for errors
2. Ensure you're using a modern browser
3. Try clearing localStorage and refreshing
4. Check that JavaScript is enabled

## 🎮 Have Fun!

Jump into the adventure and retrieve those stolen artifacts! Good luck, hero! 🎭⚔️🏆
