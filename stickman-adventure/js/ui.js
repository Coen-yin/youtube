// UI Module - Complete UI Management System

import Storage from './storage.js';
import Utils from './utils.js';

export class UI {
    constructor(storage, audio) {
        this.storage = storage;
        this.audio = audio;
        this.currentScreen = 'loading';
        this.notifications = [];
        this.init();
    }

    init() {
        this.setupMainMenu();
        this.setupLevelSelect();
        this.setupShop();
        this.setupAchievements();
        this.setupSettings();
        this.setupGameUI();
    }

    // Screen Management
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.add('active');
            this.currentScreen = screenId;
        }
    }

    // Loading Screen
    updateLoadingProgress(percent, text) {
        const progress = document.getElementById('loading-progress');
        const loadingText = document.getElementById('loading-text');
        if (progress) progress.style.width = `${percent}%`;
        if (loadingText) loadingText.textContent = text;
    }

    hideLoading() {
        setTimeout(() => {
            this.showScreen('main-menu');
        }, 500);
    }

    // Main Menu
    setupMainMenu() {
        const data = this.storage.getData();
        
        document.getElementById('btn-start')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.onStartGame();
        });
        
        document.getElementById('btn-continue')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.onContinueGame();
        });
        
        document.getElementById('btn-level-select')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.showLevelSelect();
        });
        
        document.getElementById('btn-shop')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.showShop();
        });
        
        document.getElementById('btn-achievements')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.showAchievements();
        });
        
        document.getElementById('btn-settings')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.showSettings();
        });
        
        this.updateMainMenuStats();
    }

    updateMainMenuStats() {
        const data = this.storage.getData();
        document.getElementById('menu-level').textContent = `Level ${data.playerLevel}`;
        document.getElementById('menu-stars').textContent = `${data.stars} Stars`;
        document.getElementById('menu-coins').textContent = `${data.coins} Coins`;
    }

    // Level Select
    setupLevelSelect() {
        document.getElementById('btn-back-levels')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.showScreen('main-menu');
        });
    }

    showLevelSelect() {
        this.showScreen('level-select');
        this.renderLevelCards();
    }

    renderLevelCards() {
        const data = this.storage.getData();
        const grid = document.getElementById('level-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        const levels = [
            { num: 1, name: 'Dark Forest', enemies: 8, time: '5:00' },
            { num: 2, name: 'Crimson Caves', enemies: 15, time: '8:00' },
            { num: 3, name: 'Void Castle', enemies: 'Boss', time: '10:00' }
        ];
        
        levels.forEach(level => {
            const card = document.createElement('div');
            card.className = 'level-card';
            
            const isLocked = level.num > data.currentLevel;
            if (isLocked) card.classList.add('locked');
            
            const stars = data.levelStars[level.num] || 0;
            const bestTime = data.levelBestTimes[level.num];
            
            card.innerHTML = `
                <div class="level-number">Level ${level.num}</div>
                <div class="level-name">${level.name}</div>
                <div class="level-stars">
                    ${[1, 2, 3].map(s => `<span class="star ${s <= stars ? 'earned' : ''}">⭐</span>`).join('')}
                </div>
                <div class="level-stats">
                    <span>👾 ${level.enemies}</span>
                    <span>⏱️ ${bestTime ? Utils.formatTime(bestTime) : level.time}</span>
                </div>
            `;
            
            if (!isLocked) {
                card.addEventListener('click', () => {
                    this.audio.playSFX('buttonClick');
                    this.onSelectLevel(level.num);
                });
            }
            
            grid.appendChild(card);
        });
    }

    // Shop
    setupShop() {
        document.getElementById('btn-back-shop')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.showScreen('main-menu');
        });
        
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.audio.playSFX('buttonClick');
                this.switchShopTab(btn.dataset.tab);
            });
        });
    }

    showShop() {
        this.showScreen('shop-screen');
        this.updateShopCoins();
        this.renderShopItems();
    }

    updateShopCoins() {
        const data = this.storage.getData();
        document.getElementById('shop-coins').textContent = data.coins;
    }

    switchShopTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        document.querySelector(`[data-tab="${tab}"]`)?.classList.add('active');
        document.getElementById(`${tab}-tab`)?.classList.add('active');
    }

    renderShopItems() {
        this.renderSkins();
        this.renderUpgrades();
        this.renderAbilities();
    }

    renderSkins() {
        const data = this.storage.getData();
        const container = document.getElementById('skins-tab');
        if (!container) return;
        
        const skins = [
            { id: 'default', name: 'Default', price: 0, icon: '🧍' },
            { id: 'red', name: 'Red Warrior', price: 100, icon: '🔴' },
            { id: 'blue', name: 'Blue Knight', price: 150, icon: '🔵' },
            { id: 'green', name: 'Green Ranger', price: 200, icon: '🟢' },
            { id: 'purple', name: 'Purple Mage', price: 250, icon: '🟣' },
            { id: 'gold', name: 'Golden Hero', price: 500, icon: '🟡' },
            { id: 'shadow', name: 'Shadow Ninja', price: 750, icon: '⚫' },
            { id: 'rainbow', name: 'Rainbow Legend', price: 1000, icon: '🌈' }
        ];
        
        container.innerHTML = skins.map(skin => {
            const owned = data.unlockedSkins.includes(skin.id);
            const equipped = data.equippedSkin === skin.id;
            
            return `
                <div class="shop-item ${owned ? 'owned' : ''} ${equipped ? 'equipped' : ''}">
                    <div class="item-icon">${skin.icon}</div>
                    <div class="item-name">${skin.name}</div>
                    <div class="item-description">${equipped ? 'Currently Equipped' : owned ? 'Owned' : 'Locked'}</div>
                    ${!owned ? `<div class="item-price"><span>🪙</span>${skin.price}</div>` : ''}
                    <button class="btn btn-sm item-button" data-skin="${skin.id}" data-price="${skin.price}">
                        ${equipped ? 'Equipped' : owned ? 'Equip' : 'Buy'}
                    </button>
                </div>
            `;
        }).join('');
        
        container.querySelectorAll('.item-button').forEach(btn => {
            btn.addEventListener('click', () => this.handleSkinPurchase(btn));
        });
    }

    renderUpgrades() {
        const data = this.storage.getData();
        const container = document.getElementById('upgrades-tab');
        if (!container) return;
        
        const upgrades = [
            { type: 'maxHealth', name: 'Max Health', icon: '❤️', current: data.upgrades.maxHealth, cost: 150 },
            { type: 'attackDamage', name: 'Attack Damage', icon: '⚔️', current: data.upgrades.attackDamage, cost: 200 },
            { type: 'moveSpeed', name: 'Move Speed', icon: '👟', current: data.upgrades.moveSpeed, cost: 180 },
            { type: 'jumpPower', name: 'Jump Power', icon: '🦘', current: data.upgrades.jumpPower, cost: 160 },
            { type: 'defense', name: 'Defense', icon: '🛡️', current: data.upgrades.defense, cost: 220 }
        ];
        
        container.innerHTML = upgrades.map(upgrade => {
            return `
                <div class="shop-item">
                    <div class="item-icon">${upgrade.icon}</div>
                    <div class="item-name">${upgrade.name}</div>
                    <div class="item-description">Current: ${upgrade.current}</div>
                    <div class="item-price"><span>🪙</span>${upgrade.cost}</div>
                    <button class="btn btn-sm item-button" data-upgrade="${upgrade.type}" data-cost="${upgrade.cost}">
                        Upgrade
                    </button>
                </div>
            `;
        }).join('');
        
        container.querySelectorAll('.item-button').forEach(btn => {
            btn.addEventListener('click', () => this.handleUpgradePurchase(btn));
        });
    }

    renderAbilities() {
        const data = this.storage.getData();
        const container = document.getElementById('abilities-tab');
        if (!container) return;
        
        const abilities = [
            { id: 'dash', name: 'Dash', icon: '💨', description: 'Quick dash forward', cost: 300 },
            { id: 'special', name: 'Special Attack', icon: '💥', description: 'Powerful area attack', cost: 500 },
            { id: 'shield', name: 'Shield', icon: '🛡️', description: 'Temporary invincibility', cost: 400 }
        ];
        
        container.innerHTML = abilities.map(ability => {
            const owned = data.unlockedAbilities.includes(ability.id);
            
            return `
                <div class="shop-item ${owned ? 'owned' : ''}">
                    <div class="item-icon">${ability.icon}</div>
                    <div class="item-name">${ability.name}</div>
                    <div class="item-description">${ability.description}</div>
                    ${!owned ? `<div class="item-price"><span>🪙</span>${ability.cost}</div>` : ''}
                    <button class="btn btn-sm item-button" data-ability="${ability.id}" data-cost="${ability.cost}" ${owned ? 'disabled' : ''}>
                        ${owned ? 'Unlocked' : 'Unlock'}
                    </button>
                </div>
            `;
        }).join('');
        
        container.querySelectorAll('.item-button').forEach(btn => {
            if (!btn.disabled) {
                btn.addEventListener('click', () => this.handleAbilityPurchase(btn));
            }
        });
    }

    handleSkinPurchase(btn) {
        const skinId = btn.dataset.skin;
        const price = parseInt(btn.dataset.price);
        const data = this.storage.getData();
        
        if (data.unlockedSkins.includes(skinId)) {
            this.storage.equipSkin(skinId);
            this.audio.playSFX('buttonClick');
            this.showNotification('Skin equipped!', 'success');
            this.renderSkins();
        } else if (this.storage.spendCoins(price)) {
            this.storage.unlockSkin(skinId);
            this.storage.equipSkin(skinId);
            this.audio.playSFX('unlock');
            this.showNotification('Skin unlocked!', 'success');
            this.updateShopCoins();
            this.renderSkins();
        } else {
            this.audio.playSFX('damage');
            this.showNotification('Not enough coins!', 'error');
        }
    }

    handleUpgradePurchase(btn) {
        const upgradeType = btn.dataset.upgrade;
        const cost = parseInt(btn.dataset.cost);
        
        if (this.storage.purchaseUpgrade(upgradeType, cost)) {
            this.audio.playSFX('powerup');
            this.showNotification('Upgrade purchased!', 'success');
            this.updateShopCoins();
            this.renderUpgrades();
        } else {
            this.audio.playSFX('damage');
            this.showNotification('Not enough coins!', 'error');
        }
    }

    handleAbilityPurchase(btn) {
        const abilityId = btn.dataset.ability;
        const cost = parseInt(btn.dataset.cost);
        
        if (this.storage.spendCoins(cost)) {
            this.storage.unlockAbility(abilityId);
            this.audio.playSFX('unlock');
            this.showNotification('Ability unlocked!', 'success');
            this.updateShopCoins();
            this.renderAbilities();
        } else {
            this.audio.playSFX('damage');
            this.showNotification('Not enough coins!', 'error');
        }
    }

    // Achievements
    setupAchievements() {
        document.getElementById('btn-back-achievements')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.showScreen('main-menu');
        });
    }

    showAchievements() {
        this.showScreen('achievements-screen');
        this.renderAchievements();
    }

    renderAchievements() {
        const data = this.storage.getData();
        const container = document.getElementById('achievements-grid');
        if (!container) return;
        
        const achievements = this.getAchievementsList();
        
        const unlocked = Object.keys(data.achievements).length;
        document.getElementById('achievements-unlocked').textContent = unlocked;
        document.getElementById('achievements-total').textContent = achievements.length;
        
        container.innerHTML = achievements.map(achievement => {
            const isUnlocked = data.achievements[achievement.id]?.unlocked;
            
            return `
                <div class="achievement-card ${isUnlocked ? 'unlocked' : ''}">
                    <div class="achievement-icon">${achievement.icon}</div>
                    <div class="achievement-info">
                        <div class="achievement-name">${achievement.name}</div>
                        <div class="achievement-description">${achievement.description}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    getAchievementsList() {
        return [
            { id: 'first_blood', name: 'First Blood', description: 'Defeat your first enemy', icon: '⚔️' },
            { id: 'coin_collector', name: 'Coin Collector', description: 'Collect 100 coins', icon: '🪙' },
            { id: 'untouchable', name: 'Untouchable', description: 'Complete a level without taking damage', icon: '🛡️' },
            { id: 'speed_runner', name: 'Speed Runner', description: 'Complete level 1 in under 3 minutes', icon: '⏱️' },
            { id: 'combo_master', name: 'Combo Master', description: 'Perform a 10-hit combo', icon: '💥' },
            { id: 'all_stars', name: 'Star Collector', description: 'Get all 3 stars in every level', icon: '⭐' },
            { id: 'boss_slayer', name: 'Boss Slayer', description: 'Defeat the final boss', icon: '👑' },
            { id: 'fashionista', name: 'Fashionista', description: 'Unlock all skins', icon: '👔' },
            { id: 'rich', name: 'Wealthy', description: 'Accumulate 1000 coins', icon: '💰' },
            { id: 'survivor', name: 'Survivor', description: 'Complete all levels', icon: '🏆' }
        ];
    }

    // Settings
    setupSettings() {
        document.getElementById('btn-back-settings')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.showScreen('main-menu');
        });
        
        const data = this.storage.getData();
        
        document.getElementById('setting-sfx').checked = data.settings.sfxEnabled;
        document.getElementById('setting-music').checked = data.settings.musicEnabled;
        document.getElementById('setting-particles').checked = data.settings.particlesEnabled;
        document.getElementById('setting-shake').checked = data.settings.shakeEnabled;
        document.getElementById('setting-fps').checked = data.settings.showFPS;
        
        document.getElementById('setting-sfx')?.addEventListener('change', (e) => {
            this.storage.updateSettings({ sfxEnabled: e.target.checked });
        });
        
        document.getElementById('setting-music')?.addEventListener('change', (e) => {
            this.storage.updateSettings({ musicEnabled: e.target.checked });
        });
        
        document.getElementById('setting-particles')?.addEventListener('change', (e) => {
            this.storage.updateSettings({ particlesEnabled: e.target.checked });
        });
        
        document.getElementById('setting-shake')?.addEventListener('change', (e) => {
            this.storage.updateSettings({ shakeEnabled: e.target.checked });
        });
        
        document.getElementById('setting-fps')?.addEventListener('change', (e) => {
            this.storage.updateSettings({ showFPS: e.target.checked });
            this.toggleFPS(e.target.checked);
        });
        
        document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all progress? This cannot be undone!')) {
                this.storage.reset();
                this.audio.playSFX('buttonClick');
                this.showNotification('Progress reset!', 'warning');
                location.reload();
            }
        });
    }

    showSettings() {
        this.showScreen('settings-screen');
    }

    toggleFPS(show) {
        const fpsCounter = document.getElementById('fps-counter');
        if (fpsCounter) {
            fpsCounter.classList.toggle('visible', show);
        }
    }

    // Game UI
    setupGameUI() {
        document.getElementById('btn-pause')?.addEventListener('click', () => {
            this.audio.playSFX('buttonClick');
            this.onPause();
        });
    }

    updateHUD(player, level) {
        // Health
        const healthPercent = (player.health / player.maxHealth) * 100;
        document.getElementById('health-fill').style.width = `${healthPercent}%`;
        document.getElementById('health-text').textContent = `${player.health}/${player.maxHealth}`;
        
        // XP
        const xpNeeded = this.storage.getXPForLevel(player.level);
        const xpPercent = (player.xp / xpNeeded) * 100;
        document.getElementById('xp-fill').style.width = `${xpPercent}%`;
        document.getElementById('xp-text').textContent = `Level ${player.level}`;
        
        // Coins
        document.getElementById('hud-coins').textContent = player.coins;
    }

    updateBossHealth(boss) {
        const bossBar = document.getElementById('boss-health-bar');
        if (boss && boss.state !== 'dead') {
            bossBar.classList.add('active');
            document.getElementById('boss-name').textContent = boss.name;
            document.getElementById('boss-health-fill').style.width = `${boss.getHealthPercent() * 100}%`;
        } else {
            bossBar.classList.remove('active');
        }
    }

    // Notifications
    showNotification(message, type = 'info') {
        const container = document.getElementById('notifications');
        if (!container) return;
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };
        
        notification.innerHTML = `
            <span class="notification-icon">${icons[type] || 'ℹ'}</span>
            <span class="notification-text">${message}</span>
        `;
        
        container.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Callbacks (to be set by game)
    onStartGame() {}
    onContinueGame() {}
    onSelectLevel(levelNum) {}
    onPause() {}
}

export default UI;
