// Storage Module - LocalStorage Management

export class Storage {
    constructor() {
        this.storageKey = 'stickman_adventure_save';
        this.defaultData = {
            playerLevel: 1,
            playerXP: 0,
            coins: 0,
            stars: 0,
            currentLevel: 1,
            levelsCompleted: [],
            levelStars: {},
            levelBestTimes: {},
            unlockedSkins: ['default'],
            equippedSkin: 'default',
            unlockedAbilities: [],
            upgrades: {
                maxHealth: 100,
                attackDamage: 10,
                moveSpeed: 5,
                jumpPower: 12,
                defense: 0
            },
            achievements: {},
            settings: {
                sfxEnabled: true,
                musicEnabled: true,
                particlesEnabled: true,
                shakeEnabled: true,
                showFPS: false
            },
            stats: {
                totalPlayTime: 0,
                totalDeaths: 0,
                totalKills: 0,
                totalCoins: 0,
                totalJumps: 0,
                totalAttacks: 0
            }
        };
    }

    // Load data from localStorage
    load() {
        try {
            const data = localStorage.getItem(this.storageKey);
            if (data) {
                const parsed = JSON.parse(data);
                return { ...this.defaultData, ...parsed };
            }
        } catch (error) {
            console.error('Error loading save data:', error);
        }
        return { ...this.defaultData };
    }

    // Save data to localStorage
    save(data) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving data:', error);
            return false;
        }
    }

    // Reset all data
    reset() {
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (error) {
            console.error('Error resetting data:', error);
            return false;
        }
    }

    // Check if save exists
    hasSave() {
        return localStorage.getItem(this.storageKey) !== null;
    }

    // Update specific field
    update(field, value) {
        const data = this.load();
        data[field] = value;
        return this.save(data);
    }

    // Add coins
    addCoins(amount) {
        const data = this.load();
        data.coins += amount;
        data.stats.totalCoins += amount;
        return this.save(data);
    }

    // Spend coins
    spendCoins(amount) {
        const data = this.load();
        if (data.coins >= amount) {
            data.coins -= amount;
            this.save(data);
            return true;
        }
        return false;
    }

    // Add XP and handle level up
    addXP(amount) {
        const data = this.load();
        data.playerXP += amount;
        
        // Calculate level up
        const xpNeeded = this.getXPForLevel(data.playerLevel);
        if (data.playerXP >= xpNeeded) {
            data.playerXP -= xpNeeded;
            data.playerLevel++;
            this.save(data);
            return { leveledUp: true, newLevel: data.playerLevel };
        }
        
        this.save(data);
        return { leveledUp: false };
    }

    // Calculate XP needed for next level
    getXPForLevel(level) {
        return Math.floor(100 * Math.pow(1.5, level - 1));
    }

    // Complete level
    completeLevel(levelNum, stars, time, coinsCollected) {
        const data = this.load();
        
        // Add to completed levels
        if (!data.levelsCompleted.includes(levelNum)) {
            data.levelsCompleted.push(levelNum);
        }
        
        // Update best stars
        const currentStars = data.levelStars[levelNum] || 0;
        if (stars > currentStars) {
            data.levelStars[levelNum] = stars;
            data.stars += (stars - currentStars);
        }
        
        // Update best time
        const currentBestTime = data.levelBestTimes[levelNum];
        if (!currentBestTime || time < currentBestTime) {
            data.levelBestTimes[levelNum] = time;
        }
        
        // Update current level
        if (levelNum === data.currentLevel) {
            data.currentLevel = levelNum + 1;
        }
        
        this.save(data);
        return data;
    }

    // Unlock skin
    unlockSkin(skinId) {
        const data = this.load();
        if (!data.unlockedSkins.includes(skinId)) {
            data.unlockedSkins.push(skinId);
            this.save(data);
            return true;
        }
        return false;
    }

    // Equip skin
    equipSkin(skinId) {
        const data = this.load();
        if (data.unlockedSkins.includes(skinId)) {
            data.equippedSkin = skinId;
            this.save(data);
            return true;
        }
        return false;
    }

    // Unlock ability
    unlockAbility(abilityId) {
        const data = this.load();
        if (!data.unlockedAbilities.includes(abilityId)) {
            data.unlockedAbilities.push(abilityId);
            this.save(data);
            return true;
        }
        return false;
    }

    // Purchase upgrade
    purchaseUpgrade(upgradeType, cost) {
        const data = this.load();
        if (data.coins >= cost) {
            data.coins -= cost;
            
            // Apply upgrade
            switch(upgradeType) {
                case 'maxHealth':
                    data.upgrades.maxHealth += 20;
                    break;
                case 'attackDamage':
                    data.upgrades.attackDamage += 5;
                    break;
                case 'moveSpeed':
                    data.upgrades.moveSpeed += 1;
                    break;
                case 'jumpPower':
                    data.upgrades.jumpPower += 2;
                    break;
                case 'defense':
                    data.upgrades.defense += 2;
                    break;
            }
            
            this.save(data);
            return true;
        }
        return false;
    }

    // Unlock achievement
    unlockAchievement(achievementId) {
        const data = this.load();
        if (!data.achievements[achievementId]) {
            data.achievements[achievementId] = {
                unlocked: true,
                unlockedAt: Date.now()
            };
            this.save(data);
            return true;
        }
        return false;
    }

    // Update settings
    updateSettings(settings) {
        const data = this.load();
        data.settings = { ...data.settings, ...settings };
        return this.save(data);
    }

    // Update stats
    updateStats(stats) {
        const data = this.load();
        data.stats = { ...data.stats, ...stats };
        return this.save(data);
    }

    // Increment stat
    incrementStat(statName, amount = 1) {
        const data = this.load();
        if (data.stats.hasOwnProperty(statName)) {
            data.stats[statName] += amount;
            this.save(data);
        }
    }

    // Get all data
    getData() {
        return this.load();
    }

    // Export save data
    exportData() {
        const data = this.load();
        return btoa(JSON.stringify(data));
    }

    // Import save data
    importData(encodedData) {
        try {
            const data = JSON.parse(atob(encodedData));
            return this.save(data);
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
}

export default Storage;
