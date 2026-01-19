// Main Game Module - Complete Game Loop and State Management

import Storage from './storage.js';
import Audio from './audio.js';
import ParticleSystem from './particles.js';
import Collision from './collision.js';
import Controls from './controls.js';
import Player from './player.js';
import { createEnemy } from './enemies.js';
import Level from './levels.js';
import UI from './ui.js';
import Utils from './utils.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Systems
        this.storage = new Storage();
        this.audio = new Audio();
        this.particles = new ParticleSystem();
        this.collision = new Collision();
        this.controls = new Controls();
        this.ui = new UI(this.storage, this.audio);
        
        // Game state
        this.state = 'menu'; // menu, playing, paused, gameover, victory
        this.currentLevel = null;
        this.levelNumber = 1;
        this.player = null;
        this.enemies = [];
        this.boss = null;
        
        // Camera
        this.camera = { x: 0, y: 0, width: 800, height: 600 };
        
        // Game stats
        this.levelStartTime = 0;
        this.starsCollected = 0;
        this.coinsThisLevel = 0;
        this.enemiesKilled = 0;
        this.currentCheckpoint = null;
        
        // Performance
        this.lastTime = 0;
        this.fps = 60;
        this.frameCount = 0;
        this.fpsUpdateTime = 0;
        
        // Screen shake
        this.shakeIntensity = 0;
        this.shakeDuration = 0;
        
        this.init();
    }

    async init() {
        // Load game data
        const data = this.storage.getData();
        
        // Setup UI callbacks
        this.ui.onStartGame = () => this.startNewGame();
        this.ui.onContinueGame = () => this.continueGame();
        this.ui.onSelectLevel = (levelNum) => this.startLevel(levelNum);
        this.ui.onPause = () => this.togglePause();
        
        // Setup controls
        this.controls.on('jump', () => this.handleJump());
        this.controls.on('attack', () => this.handleAttack());
        this.controls.on('special', () => this.handleSpecial());
        this.controls.on('pause', () => this.togglePause());
        
        // Setup canvas
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Setup pause menu buttons
        this.setupPauseMenu();
        
        // Apply settings
        this.applySettings(data.settings);
        
        // Simulate loading
        await this.simulateLoading();
        
        // Start game loop
        this.startGameLoop();
    }

    setupPauseMenu() {
        document.getElementById('btn-resume')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.togglePause();
        });
        
        document.getElementById('btn-restart')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            document.getElementById('pause-menu').classList.remove('active');
            this.startLevel(this.levelNumber);
        });
        
        document.getElementById('btn-pause-settings')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            // Show settings overlay
            this.ui.showSettings();
            document.getElementById('pause-menu').classList.remove('active');
        });
        
        document.getElementById('btn-main-menu')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            document.getElementById('pause-menu').classList.remove('active');
            this.state = 'menu';
            this.ui.showScreen('main-menu');
            this.ui.updateMainMenuStats();
        });
    }

    async simulateLoading() {
        const steps = [
            { percent: 20, text: 'Loading assets...' },
            { percent: 40, text: 'Initializing systems...' },
            { percent: 60, text: 'Setting up controls...' },
            { percent: 80, text: 'Preparing adventure...' },
            { percent: 100, text: 'Ready!' }
        ];
        
        for (const step of steps) {
            this.ui.updateLoadingProgress(step.percent, step.text);
            await new Promise(resolve => setTimeout(resolve, 300));
        }
        
        this.ui.hideLoading();
    }

    startGameLoop() {
        const gameLoop = (timestamp) => {
            const deltaTime = Math.min((timestamp - this.lastTime) / 1000, 0.1);
            this.lastTime = timestamp;
            
            this.update(deltaTime);
            this.render();
            this.updateFPS(deltaTime);
            
            requestAnimationFrame(gameLoop);
        };
        
        requestAnimationFrame(gameLoop);
    }

    update(deltaTime) {
        if (this.state !== 'playing') return;
        
        // Update player
        if (this.player) {
            this.player.update(deltaTime, this.controls, this.collision, this.currentLevel.platforms);
            
            // Check player death
            if (this.player.state === 'dead') {
                this.handlePlayerDeath();
            }
            
            // Check hazards
            this.checkHazards();
            
            // Check collectibles
            this.checkCollectibles();
            
            // Check checkpoints
            this.checkCheckpoints();
            
            // Check level completion
            this.checkLevelComplete();
        }
        
        // Update enemies
        this.enemies = this.enemies.filter(enemy => {
            if (enemy.state === 'dead') return false;
            
            enemy.update(deltaTime, this.player, this.collision, this.currentLevel.platforms);
            
            // Check enemy attacks
            if (enemy.state === 'attack' && enemy.attackCooldown > enemy.attackRate - 0.1) {
                const hitbox = enemy.getAttackHitbox();
                if (this.collision.checkAABB(this.player.getHitbox(), hitbox)) {
                    this.handlePlayerHit(enemy.damage);
                }
            }
            
            // Check ranged enemy projectiles
            if (enemy.projectiles) {
                enemy.projectiles.forEach(proj => {
                    if (this.collision.checkAABB(this.player.getHitbox(), {
                        x: proj.x - 4, y: proj.y - 4, width: 8, height: 8
                    })) {
                        this.handlePlayerHit(proj.damage);
                        proj.lifetime = 0;
                    }
                });
            }
            
            return true;
        });
        
        // Update boss
        if (this.boss && this.boss.state !== 'dead') {
            this.boss.update(deltaTime, this.player, this.collision, this.currentLevel.platforms);
            
            // Boss attacks
            if (this.boss.isCharging && this.collision.checkAABB(this.player.getHitbox(), this.boss)) {
                this.handlePlayerHit(this.boss.damage);
            }
            
            // Boss projectiles
            this.boss.projectiles.forEach(proj => {
                const dist = Utils.distance(
                    proj.x, proj.y,
                    this.player.x + this.player.width / 2,
                    this.player.y + this.player.height / 2
                );
                if (dist < proj.radius + this.player.width / 2) {
                    this.handlePlayerHit(proj.damage);
                    proj.lifetime = 0;
                }
            });
            
            // Spawn summoned enemies
            const summoned = this.boss.getSummonedEnemies();
            summoned.forEach(data => {
                this.enemies.push(createEnemy(data.type, data.x, data.y));
            });
            
            this.ui.updateBossHealth(this.boss);
        }
        
        // Update particles
        this.particles.update(deltaTime);
        
        // Update camera
        this.updateCamera();
        
        // Update screen shake
        if (this.shakeDuration > 0) {
            this.shakeDuration -= deltaTime;
        }
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#0a0a14';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.state !== 'playing' || !this.currentLevel) return;
        
        // Apply screen shake
        if (this.shakeDuration > 0) {
            const data = this.storage.getData();
            if (data.settings.shakeEnabled) {
                const offsetX = (Math.random() - 0.5) * this.shakeIntensity;
                const offsetY = (Math.random() - 0.5) * this.shakeIntensity;
                this.ctx.save();
                this.ctx.translate(offsetX, offsetY);
            }
        }
        
        // Draw level
        this.currentLevel.draw(this.ctx, this.camera);
        
        // Draw enemies
        this.enemies.forEach(enemy => enemy.draw(this.ctx, this.camera));
        
        // Draw boss
        if (this.boss) {
            this.boss.draw(this.ctx, this.camera);
        }
        
        // Draw player
        if (this.player) {
            this.player.draw(this.ctx, this.camera);
        }
        
        // Draw particles
        this.particles.draw(this.ctx);
        
        if (this.shakeDuration > 0 && this.storage.getData().settings.shakeEnabled) {
            this.ctx.restore();
        }
        
        // Update HUD
        this.ui.updateHUD(this.player, this.currentLevel);
    }

    // Game Actions
    startNewGame() {
        this.startLevel(1);
    }

    continueGame() {
        const data = this.storage.getData();
        this.startLevel(data.currentLevel);
    }

    startLevel(levelNum) {
        this.levelNumber = levelNum;
        this.currentLevel = new Level(levelNum);
        
        const data = this.storage.getData();
        this.player = new Player(
            this.currentLevel.startPoint.x,
            this.currentLevel.startPoint.y,
            data
        );
        
        this.enemies = [...this.currentLevel.enemies];
        this.boss = this.currentLevel.boss;
        
        this.levelStartTime = Date.now();
        this.starsCollected = 0;
        this.coinsThisLevel = 0;
        this.enemiesKilled = 0;
        this.currentCheckpoint = null;
        
        this.state = 'playing';
        this.ui.showScreen('game-container');
        
        // Show story
        if (this.currentLevel.story.length > 0) {
            this.showStory(this.currentLevel.story);
        }
        
        this.audio.resume();
    }

    showStory(storyLines) {
        const dialog = document.getElementById('story-dialog');
        const text = document.getElementById('story-text');
        const btn = document.getElementById('btn-story-continue');
        
        let currentLine = 0;
        
        const showNextLine = () => {
            if (currentLine < storyLines.length) {
                text.textContent = storyLines[currentLine];
                currentLine++;
            } else {
                dialog.classList.remove('active');
                btn.removeEventListener('click', showNextLine);
            }
        };
        
        dialog.classList.add('active');
        btn.addEventListener('click', showNextLine);
        showNextLine();
    }

    handleJump() {
        if (this.state !== 'playing' || !this.player) return;
        
        const jumpType = this.player.jump();
        if (jumpType) {
            this.audio.playSFX(jumpType);
            this.particles.createJumpDust(
                this.player.x + this.player.width / 2,
                this.player.y + this.player.height
            );
            this.storage.incrementStat('totalJumps');
        }
    }

    handleAttack() {
        if (this.state !== 'playing' || !this.player) return;
        
        if (this.player.attack()) {
            this.audio.playSFX('attack');
            this.particles.createAttackSlash(
                this.player.x + this.player.width / 2,
                this.player.y + this.player.height / 2,
                this.player.direction
            );
            this.storage.incrementStat('totalAttacks');
            
            // Check hits
            const hitbox = this.player.getAttackHitbox();
            const damage = this.player.getAttackDamage();
            
            this.enemies.forEach(enemy => {
                if (this.collision.checkAABB(hitbox, enemy)) {
                    this.handleEnemyHit(enemy, damage);
                }
            });
            
            if (this.boss && this.collision.checkAABB(hitbox, this.boss)) {
                this.handleBossHit(damage);
            }
            
            this.controls.vibrate(30);
        }
    }

    handleSpecial() {
        if (this.state !== 'playing' || !this.player) return;
        
        const special = this.player.useSpecialAbility();
        if (special) {
            this.audio.playSFX('powerup');
            this.particles.createPowerUpEffect(special.x, special.y);
            this.screenShake(10, 0.3);
            
            this.enemies.forEach(enemy => {
                const dist = Utils.distance(
                    special.x, special.y,
                    enemy.x + enemy.width / 2,
                    enemy.y + enemy.height / 2
                );
                if (dist < special.radius) {
                    this.handleEnemyHit(enemy, special.damage);
                }
            });
        }
    }

    handleEnemyHit(enemy, damage) {
        const actualDamage = enemy.takeDamage(damage);
        if (actualDamage) {
            this.audio.playSFX('hit');
            this.particles.createHitImpact(
                enemy.x + enemy.width / 2,
                enemy.y + enemy.height / 2
            );
            
            if (enemy.state === 'dead') {
                this.handleEnemyDeath(enemy);
            }
        }
    }

    handleEnemyDeath(enemy) {
        this.audio.playSFX('enemyDeath');
        this.particles.createExplosion(
            enemy.x + enemy.width / 2,
            enemy.y + enemy.height / 2,
            enemy.color
        );
        
        this.enemiesKilled++;
        this.player.addXP(enemy.xpReward);
        this.player.addCoins(enemy.coinReward);
        this.coinsThisLevel += enemy.coinReward;
        
        this.storage.incrementStat('totalKills');
        this.checkAchievements();
    }

    handleBossHit(damage) {
        const actualDamage = this.boss.takeDamage(damage);
        if (actualDamage) {
            this.audio.playSFX('bossHit');
            this.particles.createHitImpact(
                this.boss.x + this.boss.width / 2,
                this.boss.y + this.boss.height / 2
            );
            this.screenShake(15, 0.2);
            
            if (this.boss.state === 'dead') {
                this.handleBossDeath();
            }
        }
    }

    handleBossDeath() {
        this.audio.playSFX('victory');
        this.particles.createExplosion(
            this.boss.x + this.boss.width / 2,
            this.boss.y + this.boss.height / 2,
            this.boss.color,
            50
        );
        
        this.player.addXP(this.boss.xpReward);
        this.player.addCoins(this.boss.coinReward);
        this.coinsThisLevel += this.boss.coinReward;
        
        this.screenShake(20, 0.5);
        
        setTimeout(() => {
            this.completeLevel();
        }, 2000);
    }

    handlePlayerHit(damage) {
        const actualDamage = this.player.takeDamage(damage);
        if (actualDamage) {
            this.audio.playSFX('damage');
            this.particles.createHitImpact(
                this.player.x + this.player.width / 2,
                this.player.y + this.player.height / 2
            );
            this.screenShake(8, 0.15);
            this.controls.vibrate(100);
        }
    }

    handlePlayerDeath() {
        this.audio.playSFX('death');
        this.particles.createDeathEffect(
            this.player.x + this.player.width / 2,
            this.player.y + this.player.height / 2,
            this.player.width,
            this.player.height
        );
        
        this.storage.incrementStat('totalDeaths');
        
        setTimeout(() => {
            this.showGameOver();
        }, 1500);
    }

    checkHazards() {
        this.currentLevel.hazards.forEach(hazard => {
            if (this.collision.checkAABB(this.player.getHitbox(), hazard)) {
                this.handlePlayerHit(hazard.damage);
            }
        });
    }

    checkCollectibles() {
        this.currentLevel.collectibles.forEach(item => {
            if (item.collected) return;
            
            const itemRect = { x: item.x - 10, y: item.y - 10, width: 20, height: 20 };
            if (this.collision.checkAABB(this.player.getHitbox(), itemRect)) {
                item.collected = true;
                
                if (item.type === 'coin') {
                    this.audio.playSFX('coin');
                    this.player.addCoins(item.value);
                    this.coinsThisLevel += item.value;
                    this.particles.createCoinCollect(item.x, item.y);
                } else if (item.type === 'health') {
                    this.audio.playSFX('powerup');
                    this.player.heal(item.amount);
                    this.particles.createHealEffect(
                        this.player.x + this.player.width / 2,
                        this.player.y + this.player.height / 2,
                        this.player.width,
                        this.player.height
                    );
                } else if (item.type === 'star') {
                    this.audio.playSFX('unlock');
                    this.starsCollected++;
                    this.particles.createStarCollect(item.x, item.y);
                    this.ui.showNotification('Star collected!', 'success');
                }
            }
        });
    }

    checkCheckpoints() {
        this.currentLevel.checkpoints.forEach(cp => {
            if (cp.active) return;
            
            if (this.collision.checkAABB(this.player.getHitbox(), cp)) {
                cp.active = true;
                this.currentCheckpoint = cp;
                this.audio.playSFX('checkpoint');
                this.particles.createCheckpointEffect(cp.x, cp.y, cp.width, cp.height);
                this.ui.showNotification('Checkpoint saved!', 'success');
            }
        });
    }

    checkLevelComplete() {
        const endPoint = this.currentLevel.endPoint;
        const playerRect = this.player.getHitbox();
        
        if (Utils.distance(
            playerRect.x + playerRect.width / 2,
            playerRect.y + playerRect.height / 2,
            endPoint.x,
            endPoint.y
        ) < 50) {
            this.completeLevel();
        }
    }

    completeLevel() {
        this.state = 'victory';
        
        const timeElapsed = (Date.now() - this.levelStartTime) / 1000;
        
        // Calculate stars (3 stars max)
        let stars = this.starsCollected;
        
        // Bonus star for time
        const timeLimits = [300, 480, 600]; // 5min, 8min, 10min
        if (timeElapsed < timeLimits[this.levelNumber - 1]) stars++;
        
        // Bonus star for health
        const healthPercent = (this.player.health / this.player.maxHealth) * 100;
        if (healthPercent > 75) stars++;
        
        stars = Math.min(3, stars);
        
        // Calculate rewards
        const timeBonus = Math.floor(Math.max(0, 300 - timeElapsed) * 2);
        const healthBonus = Math.floor(healthPercent);
        const totalReward = this.coinsThisLevel + timeBonus + healthBonus;
        
        // Save progress
        this.storage.completeLevel(this.levelNumber, stars, timeElapsed, totalReward);
        this.storage.addCoins(totalReward);
        
        // Check for level up
        const xpResult = this.storage.addXP(this.player.xp);
        if (xpResult.leveledUp) {
            this.audio.playSFX('levelUp');
            this.ui.showNotification(`Level Up! Now Level ${xpResult.newLevel}!`, 'success');
        }
        
        this.checkAchievements();
        
        // Show victory screen
        this.showVictory(stars, timeBonus, healthBonus, totalReward);
    }

    showVictory(stars, timeBonus, healthBonus, totalReward) {
        const screen = document.getElementById('victory-screen');
        screen.classList.add('active');
        
        // Animate stars
        const starsDisplay = document.querySelectorAll('#stars-display .star');
        starsDisplay.forEach((star, i) => {
            star.classList.remove('earned');
            if (i < stars) {
                setTimeout(() => {
                    star.classList.add('earned');
                    this.audio.playSFX('unlock');
                }, i * 300);
            }
        });
        
        // Update stats
        document.getElementById('v-coins').textContent = this.coinsThisLevel;
        document.getElementById('v-time-bonus').textContent = timeBonus;
        document.getElementById('v-health-bonus').textContent = healthBonus;
        document.getElementById('v-total').textContent = totalReward;
        
        // Setup buttons
        document.getElementById('btn-next-level').onclick = () => {
            this.audio.playSFX('buttonClick');
            screen.classList.remove('active');
            if (this.levelNumber < 3) {
                this.startLevel(this.levelNumber + 1);
            } else {
                this.ui.showScreen('main-menu');
                this.ui.updateMainMenuStats();
            }
        };
        
        document.getElementById('btn-v-menu').onclick = () => {
            this.audio.playSFX('buttonClick');
            screen.classList.remove('active');
            this.ui.showScreen('main-menu');
            this.ui.updateMainMenuStats();
        };
    }

    showGameOver() {
        this.state = 'gameover';
        
        const screen = document.getElementById('game-over');
        screen.classList.add('active');
        
        const timeElapsed = (Date.now() - this.levelStartTime) / 1000;
        
        document.getElementById('go-coins').textContent = this.coinsThisLevel;
        document.getElementById('go-enemies').textContent = this.enemiesKilled;
        document.getElementById('go-time').textContent = Utils.formatTime(timeElapsed);
        
        document.getElementById('btn-retry').onclick = () => {
            this.audio.playSFX('buttonClick');
            screen.classList.remove('active');
            this.startLevel(this.levelNumber);
        };
        
        document.getElementById('btn-go-menu').onclick = () => {
            this.audio.playSFX('buttonClick');
            screen.classList.remove('active');
            this.ui.showScreen('main-menu');
        };
    }

    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            document.getElementById('pause-menu').classList.add('active');
        } else if (this.state === 'paused') {
            this.state = 'playing';
            document.getElementById('pause-menu').classList.remove('active');
        }
    }

    checkAchievements() {
        const data = this.storage.getData();
        
        // First Blood
        if (this.enemiesKilled === 1 && !data.achievements.first_blood) {
            this.unlockAchievement('first_blood');
        }
        
        // Coin Collector
        if (data.stats.totalCoins >= 100 && !data.achievements.coin_collector) {
            this.unlockAchievement('coin_collector');
        }
        
        // Wealthy
        if (data.coins >= 1000 && !data.achievements.rich) {
            this.unlockAchievement('rich');
        }
    }

    unlockAchievement(id) {
        if (this.storage.unlockAchievement(id)) {
            this.audio.playSFX('unlock');
            const achievement = this.ui.getAchievementsList().find(a => a.id === id);
            if (achievement) {
                this.ui.showNotification(`Achievement unlocked: ${achievement.name}!`, 'success');
            }
        }
    }

    updateCamera() {
        if (!this.player || !this.currentLevel) return;
        
        const targetX = this.player.x + this.player.width / 2 - this.camera.width / 2;
        const targetY = this.player.y + this.player.height / 2 - this.camera.height / 2;
        
        this.camera.x = Utils.lerp(this.camera.x, targetX, 0.1);
        this.camera.y = Utils.lerp(this.camera.y, targetY, 0.1);
        
        // Keep camera in bounds
        this.camera.x = Utils.clamp(this.camera.x, 0, this.currentLevel.width - this.camera.width);
        this.camera.y = Utils.clamp(this.camera.y, 0, this.currentLevel.height - this.camera.height);
    }

    screenShake(intensity, duration) {
        this.shakeIntensity = intensity;
        this.shakeDuration = duration;
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.camera.width = this.canvas.width;
        this.camera.height = this.canvas.height;
    }

    updateFPS(deltaTime) {
        this.frameCount++;
        this.fpsUpdateTime += deltaTime;
        
        if (this.fpsUpdateTime >= 1) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsUpdateTime = 0;
            
            const fpsCounter = document.getElementById('fps-counter');
            if (fpsCounter) {
                fpsCounter.textContent = `${this.fps} FPS`;
            }
        }
    }

    applySettings(settings) {
        this.audio.setEnabled(settings.sfxEnabled);
        this.particles.setEnabled(settings.particlesEnabled);
        this.ui.toggleFPS(settings.showFPS);
    }
}

// Initialize game when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new Game();
    });
} else {
    new Game();
}

export default Game;
