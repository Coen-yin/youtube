// Levels Module - 3 Complete Levels with Platforms, Hazards, Collectibles

import { createEnemy } from './enemies.js';
import Boss from './boss.js';

export class Level {
    constructor(levelNumber) {
        this.levelNumber = levelNumber;
        this.width = 3000;
        this.height = 600;
        this.platforms = [];
        this.enemies = [];
        this.hazards = [];
        this.collectibles = [];
        this.checkpoints = [];
        this.startPoint = { x: 50, y: 400 };
        this.endPoint = { x: 2900, y: 400 };
        this.boss = null;
        this.background = null;
        this.story = this.getStory(levelNumber);
        
        this.setupLevel(levelNumber);
    }

    getStory(levelNumber) {
        const stories = {
            1: [
                "The Shadow Lord has stolen the ancient artifacts from your village.",
                "Begin your journey through the Dark Forest to retrieve them.",
                "Press JUMP to jump, ATTACK to fight enemies!"
            ],
            2: [
                "You've reached the Crimson Caves.",
                "The artifacts' power grows stronger here.",
                "Be careful of the flying creatures and hazards!"
            ],
            3: [
                "The final showdown awaits in the Void Castle.",
                "Defeat the Void Master and reclaim the artifacts!",
                "This is it - give it everything you've got!"
            ]
        };
        return stories[levelNumber] || [];
    }

    setupLevel(levelNumber) {
        switch(levelNumber) {
            case 1:
                this.setupLevel1();
                break;
            case 2:
                this.setupLevel2();
                break;
            case 3:
                this.setupLevel3();
                break;
        }
    }

    setupLevel1() {
        // Ground platforms
        this.platforms.push({ x: 0, y: 550, width: 500, height: 50, type: 'ground' });
        this.platforms.push({ x: 550, y: 550, width: 400, height: 50, type: 'ground' });
        this.platforms.push({ x: 1000, y: 550, width: 500, height: 50, type: 'ground' });
        this.platforms.push({ x: 1550, y: 550, width: 450, height: 50, type: 'ground' });
        this.platforms.push({ x: 2050, y: 550, width: 950, height: 50, type: 'ground' });
        
        // Elevated platforms
        this.platforms.push({ x: 200, y: 450, width: 100, height: 20, type: 'platform' });
        this.platforms.push({ x: 350, y: 380, width: 100, height: 20, type: 'platform' });
        this.platforms.push({ x: 600, y: 420, width: 150, height: 20, type: 'platform' });
        this.platforms.push({ x: 800, y: 350, width: 120, height: 20, type: 'platform' });
        this.platforms.push({ x: 1100, y: 400, width: 150, height: 20, type: 'platform' });
        this.platforms.push({ x: 1300, y: 330, width: 100, height: 20, type: 'platform' });
        this.platforms.push({ x: 1650, y: 420, width: 180, height: 20, type: 'platform' });
        this.platforms.push({ x: 1900, y: 380, width: 120, height: 20, type: 'platform' });
        this.platforms.push({ x: 2200, y: 450, width: 150, height: 20, type: 'platform' });
        this.platforms.push({ x: 2500, y: 380, width: 120, height: 20, type: 'platform' });
        
        // Walls
        this.platforms.push({ x: 0, y: 0, width: 20, height: 600, type: 'wall' });
        this.platforms.push({ x: 2980, y: 0, width: 20, height: 600, type: 'wall' });
        
        // Enemies
        this.enemies.push(createEnemy('melee', 300, 500));
        this.enemies.push(createEnemy('melee', 700, 500));
        this.enemies.push(createEnemy('ranged', 1150, 350));
        this.enemies.push(createEnemy('melee', 1400, 500));
        this.enemies.push(createEnemy('flying', 1700, 250));
        this.enemies.push(createEnemy('melee', 2100, 500));
        this.enemies.push(createEnemy('ranged', 2450, 330));
        this.enemies.push(createEnemy('melee', 2700, 500));
        
        // Hazards (spikes)
        this.hazards.push({ x: 500, y: 530, width: 50, height: 20, type: 'spike', damage: 20 });
        this.hazards.push({ x: 950, y: 530, width: 50, height: 20, type: 'spike', damage: 20 });
        this.hazards.push({ x: 1500, y: 530, width: 50, height: 20, type: 'spike', damage: 20 });
        
        // Collectibles - Coins
        this.addCoins(150, 420, 3);
        this.addCoins(400, 350, 3);
        this.addCoins(650, 390, 4);
        this.addCoins(850, 320, 3);
        this.addCoins(1150, 370, 4);
        this.addCoins(1350, 300, 3);
        this.addCoins(1700, 390, 5);
        this.addCoins(1950, 350, 3);
        this.addCoins(2250, 420, 4);
        this.addCoins(2550, 350, 3);
        
        // Health pickups
        this.collectibles.push({ x: 450, y: 350, type: 'health', amount: 30 });
        this.collectibles.push({ x: 1250, y: 300, type: 'health', amount: 30 });
        this.collectibles.push({ x: 2400, y: 350, type: 'health', amount: 30 });
        
        // Checkpoints
        this.checkpoints.push({ x: 800, y: 500, width: 30, height: 50, active: false });
        this.checkpoints.push({ x: 1600, y: 500, width: 30, height: 50, active: false });
        
        // Stars (for rating)
        this.collectibles.push({ x: 500, y: 300, type: 'star' });
        this.collectibles.push({ x: 1400, y: 250, type: 'star' });
        this.collectibles.push({ x: 2600, y: 300, type: 'star' });
    }

    setupLevel2() {
        // More complex terrain
        this.platforms.push({ x: 0, y: 550, width: 400, height: 50, type: 'ground' });
        this.platforms.push({ x: 500, y: 550, width: 300, height: 50, type: 'ground' });
        this.platforms.push({ x: 900, y: 550, width: 400, height: 50, type: 'ground' });
        this.platforms.push({ x: 1400, y: 550, width: 350, height: 50, type: 'ground' });
        this.platforms.push({ x: 1850, y: 550, width: 400, height: 50, type: 'ground' });
        this.platforms.push({ x: 2350, y: 550, width: 650, height: 50, type: 'ground' });
        
        // Multi-level platforms
        this.platforms.push({ x: 100, y: 450, width: 120, height: 20, type: 'platform' });
        this.platforms.push({ x: 250, y: 380, width: 100, height: 20, type: 'platform' });
        this.platforms.push({ x: 150, y: 300, width: 100, height: 20, type: 'platform' });
        
        this.platforms.push({ x: 550, y: 420, width: 150, height: 20, type: 'platform' });
        this.platforms.push({ x: 650, y: 330, width: 120, height: 20, type: 'platform' });
        
        this.platforms.push({ x: 950, y: 400, width: 180, height: 20, type: 'platform' });
        this.platforms.push({ x: 1050, y: 300, width: 150, height: 20, type: 'platform' });
        this.platforms.push({ x: 1000, y: 200, width: 100, height: 20, type: 'platform' });
        
        this.platforms.push({ x: 1450, y: 420, width: 150, height: 20, type: 'platform' });
        this.platforms.push({ x: 1550, y: 330, width: 120, height: 20, type: 'platform' });
        
        this.platforms.push({ x: 1900, y: 450, width: 200, height: 20, type: 'platform' });
        this.platforms.push({ x: 2000, y: 360, width: 150, height: 20, type: 'platform' });
        
        this.platforms.push({ x: 2400, y: 420, width: 180, height: 20, type: 'platform' });
        this.platforms.push({ x: 2600, y: 350, width: 150, height: 20, type: 'platform' });
        
        // Walls
        this.platforms.push({ x: 0, y: 0, width: 20, height: 600, type: 'wall' });
        this.platforms.push({ x: 2980, y: 0, width: 20, height: 600, type: 'wall' });
        
        // More challenging enemies
        this.enemies.push(createEnemy('melee', 250, 500));
        this.enemies.push(createEnemy('ranged', 200, 350));
        this.enemies.push(createEnemy('flying', 400, 250));
        this.enemies.push(createEnemy('heavy', 650, 500));
        this.enemies.push(createEnemy('ranged', 700, 300));
        this.enemies.push(createEnemy('flying', 900, 280));
        this.enemies.push(createEnemy('melee', 1100, 500));
        this.enemies.push(createEnemy('ranged', 1100, 270));
        this.enemies.push(createEnemy('flying', 1350, 240));
        this.enemies.push(createEnemy('heavy', 1600, 500));
        this.enemies.push(createEnemy('ranged', 1600, 300));
        this.enemies.push(createEnemy('melee', 2000, 500));
        this.enemies.push(createEnemy('flying', 2100, 260));
        this.enemies.push(createEnemy('ranged', 2450, 390));
        this.enemies.push(createEnemy('heavy', 2700, 500));
        
        // More hazards
        this.hazards.push({ x: 400, y: 530, width: 100, height: 20, type: 'spike', damage: 25 });
        this.hazards.push({ x: 800, y: 530, width: 100, height: 20, type: 'spike', damage: 25 });
        this.hazards.push({ x: 1300, y: 530, width: 100, height: 20, type: 'spike', damage: 25 });
        this.hazards.push({ x: 1750, y: 530, width: 100, height: 20, type: 'spike', damage: 25 });
        this.hazards.push({ x: 2250, y: 530, width: 100, height: 20, type: 'spike', damage: 25 });
        
        // Lava pits
        this.hazards.push({ x: 450, y: 500, width: 50, height: 50, type: 'lava', damage: 50 });
        this.hazards.push({ x: 850, y: 500, width: 50, height: 50, type: 'lava', damage: 50 });
        this.hazards.push({ x: 1350, y: 500, width: 50, height: 50, type: 'lava', damage: 50 });
        
        // Collectibles
        this.addCoins(150, 420, 3);
        this.addCoins(200, 350, 3);
        this.addCoins(600, 390, 4);
        this.addCoins(700, 300, 3);
        this.addCoins(1000, 370, 4);
        this.addCoins(1100, 270, 3);
        this.addCoins(1050, 170, 5);
        this.addCoins(1500, 390, 4);
        this.addCoins(1600, 300, 3);
        this.addCoins(1950, 420, 4);
        this.addCoins(2050, 330, 3);
        this.addCoins(2450, 390, 4);
        this.addCoins(2650, 320, 4);
        
        // Health pickups
        this.collectibles.push({ x: 350, y: 350, type: 'health', amount: 40 });
        this.collectibles.push({ x: 1000, y: 170, type: 'health', amount: 40 });
        this.collectibles.push({ x: 2050, y: 330, type: 'health', amount: 40 });
        
        // Checkpoints
        this.checkpoints.push({ x: 700, y: 500, width: 30, height: 50, active: false });
        this.checkpoints.push({ x: 1500, y: 500, width: 30, height: 50, active: false });
        this.checkpoints.push({ x: 2300, y: 500, width: 30, height: 50, active: false });
        
        // Stars
        this.collectibles.push({ x: 300, y: 250, type: 'star' });
        this.collectibles.push({ x: 1050, y: 150, type: 'star' });
        this.collectibles.push({ x: 2650, y: 280, type: 'star' });
    }

    setupLevel3() {
        // Boss arena setup
        this.platforms.push({ x: 0, y: 550, width: 3000, height: 50, type: 'ground' });
        
        // Arena platforms
        this.platforms.push({ x: 200, y: 450, width: 200, height: 20, type: 'platform' });
        this.platforms.push({ x: 600, y: 400, width: 200, height: 20, type: 'platform' });
        this.platforms.push({ x: 1000, y: 350, width: 200, height: 20, type: 'platform' });
        this.platforms.push({ x: 1400, y: 300, width: 200, height: 20, type: 'platform' });
        this.platforms.push({ x: 1800, y: 350, width: 200, height: 20, type: 'platform' });
        this.platforms.push({ x: 2200, y: 400, width: 200, height: 20, type: 'platform' });
        this.platforms.push({ x: 2600, y: 450, width: 200, height: 20, type: 'platform' });
        
        // High platforms
        this.platforms.push({ x: 500, y: 250, width: 150, height: 20, type: 'platform' });
        this.platforms.push({ x: 1200, y: 180, width: 150, height: 20, type: 'platform' });
        this.platforms.push({ x: 2000, y: 220, width: 150, height: 20, type: 'platform' });
        
        // Walls
        this.platforms.push({ x: 0, y: 0, width: 20, height: 600, type: 'wall' });
        this.platforms.push({ x: 2980, y: 0, width: 20, height: 600, type: 'wall' });
        
        // Lead-up enemies before boss
        this.enemies.push(createEnemy('heavy', 300, 500));
        this.enemies.push(createEnemy('ranged', 250, 420));
        this.enemies.push(createEnemy('flying', 500, 200));
        this.enemies.push(createEnemy('heavy', 700, 500));
        this.enemies.push(createEnemy('ranged', 650, 370));
        this.enemies.push(createEnemy('flying', 900, 250));
        
        // Boss
        this.boss = new Boss(2200, 500, 3);
        
        // Hazards
        this.hazards.push({ x: 100, y: 530, width: 80, height: 20, type: 'spike', damage: 30 });
        this.hazards.push({ x: 450, y: 530, width: 80, height: 20, type: 'spike', damage: 30 });
        this.hazards.push({ x: 850, y: 530, width: 80, height: 20, type: 'spike', damage: 30 });
        this.hazards.push({ x: 1250, y: 530, width: 80, height: 20, type: 'spike', damage: 30 });
        this.hazards.push({ x: 1650, y: 530, width: 80, height: 20, type: 'spike', damage: 30 });
        this.hazards.push({ x: 2850, y: 530, width: 80, height: 20, type: 'spike', damage: 30 });
        
        // Collectibles
        this.addCoins(250, 420, 5);
        this.addCoins(550, 220, 5);
        this.addCoins(700, 370, 5);
        this.addCoins(1000, 320, 6);
        this.addCoins(1250, 150, 6);
        this.addCoins(1450, 270, 5);
        this.addCoins(1850, 320, 5);
        this.addCoins(2050, 190, 6);
        this.addCoins(2250, 370, 5);
        
        // Health pickups
        this.collectibles.push({ x: 550, y: 220, type: 'health', amount: 50 });
        this.collectibles.push({ x: 1250, y: 150, type: 'health', amount: 50 });
        this.collectibles.push({ x: 2050, y: 190, type: 'health', amount: 50 });
        
        // Checkpoints
        this.checkpoints.push({ x: 500, y: 500, width: 30, height: 50, active: false });
        this.checkpoints.push({ x: 1100, y: 500, width: 30, height: 50, active: false });
        this.checkpoints.push({ x: 1800, y: 500, width: 30, height: 50, active: false });
        
        // Stars
        this.collectibles.push({ x: 550, y: 190, type: 'star' });
        this.collectibles.push({ x: 1250, y: 120, type: 'star' });
        this.collectibles.push({ x: 2050, y: 160, type: 'star' });
    }

    addCoins(startX, startY, count) {
        const spacing = 30;
        for (let i = 0; i < count; i++) {
            this.collectibles.push({
                x: startX + (i * spacing),
                y: startY,
                type: 'coin',
                value: 10
            });
        }
    }

    draw(ctx, camera) {
        // Draw background
        this.drawBackground(ctx, camera);
        
        // Draw platforms
        this.drawPlatforms(ctx, camera);
        
        // Draw hazards
        this.drawHazards(ctx, camera);
        
        // Draw collectibles
        this.drawCollectibles(ctx, camera);
        
        // Draw checkpoints
        this.drawCheckpoints(ctx, camera);
        
        // Draw end point
        this.drawEndPoint(ctx, camera);
    }

    drawBackground(ctx, camera) {
        const colors = {
            1: { sky: '#1a1a3e', ground: '#0a0a1e' },
            2: { sky: '#3e1a1a', ground: '#1e0a0a' },
            3: { sky: '#1a1a3e', ground: '#0a0a1e' }
        };
        
        const color = colors[this.levelNumber] || colors[1];
        
        // Sky gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, color.sky);
        gradient.addColorStop(1, color.ground);
        ctx.fillStyle = gradient;
        ctx.fillRect(camera.x, camera.y, camera.width, camera.height);
    }

    drawPlatforms(ctx, camera) {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        
        this.platforms.forEach(platform => {
            if (platform.type === 'ground') {
                ctx.fillStyle = '#2a2a2a';
            } else if (platform.type === 'platform') {
                ctx.fillStyle = '#3a3a5a';
            } else {
                ctx.fillStyle = '#1a1a1a';
            }
            
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // Platform edge highlight
            ctx.strokeStyle = '#4a4a6a';
            ctx.lineWidth = 2;
            ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
        });
        
        ctx.restore();
    }

    drawHazards(ctx, camera) {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        
        this.hazards.forEach(hazard => {
            if (hazard.type === 'spike') {
                this.drawSpikes(ctx, hazard);
            } else if (hazard.type === 'lava') {
                this.drawLava(ctx, hazard);
            }
        });
        
        ctx.restore();
    }

    drawSpikes(ctx, hazard) {
        ctx.fillStyle = '#ff4444';
        const spikeCount = Math.floor(hazard.width / 10);
        const spikeWidth = hazard.width / spikeCount;
        
        for (let i = 0; i < spikeCount; i++) {
            const x = hazard.x + (i * spikeWidth);
            ctx.beginPath();
            ctx.moveTo(x, hazard.y + hazard.height);
            ctx.lineTo(x + spikeWidth / 2, hazard.y);
            ctx.lineTo(x + spikeWidth, hazard.y + hazard.height);
            ctx.closePath();
            ctx.fill();
        }
    }

    drawLava(ctx, hazard) {
        const gradient = ctx.createLinearGradient(0, hazard.y, 0, hazard.y + hazard.height);
        gradient.addColorStop(0, '#ff6600');
        gradient.addColorStop(1, '#ff0000');
        ctx.fillStyle = gradient;
        ctx.fillRect(hazard.x, hazard.y, hazard.width, hazard.height);
    }

    drawCollectibles(ctx, camera) {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        
        this.collectibles.forEach(item => {
            if (item.collected) return;
            
            if (item.type === 'coin') {
                this.drawCoin(ctx, item);
            } else if (item.type === 'health') {
                this.drawHealth(ctx, item);
            } else if (item.type === 'star') {
                this.drawStar(ctx, item);
            }
        });
        
        ctx.restore();
    }

    drawCoin(ctx, coin) {
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    drawHealth(ctx, health) {
        ctx.fillStyle = '#00ff88';
        ctx.fillRect(health.x - 8, health.y - 8, 16, 16);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(health.x - 6, health.y - 2, 12, 4);
        ctx.fillRect(health.x - 2, health.y - 6, 4, 12);
    }

    drawStar(ctx, star) {
        ctx.fillStyle = '#ffff00';
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
            const radius = i % 2 === 0 ? 12 : 6;
            const x = star.x + Math.cos(angle) * radius;
            const y = star.y + Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    drawCheckpoints(ctx, camera) {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        
        this.checkpoints.forEach(cp => {
            ctx.fillStyle = cp.active ? '#00ff88' : '#666666';
            ctx.fillRect(cp.x, cp.y, cp.width, cp.height);
            
            // Flag
            ctx.fillStyle = cp.active ? '#00ff88' : '#888888';
            ctx.beginPath();
            ctx.moveTo(cp.x + cp.width / 2, cp.y);
            ctx.lineTo(cp.x + cp.width / 2 + 20, cp.y + 10);
            ctx.lineTo(cp.x + cp.width / 2, cp.y + 20);
            ctx.closePath();
            ctx.fill();
        });
        
        ctx.restore();
    }

    drawEndPoint(ctx, camera) {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        
        ctx.fillStyle = '#00d4ff';
        ctx.fillRect(this.endPoint.x - 20, this.endPoint.y - 50, 40, 50);
        ctx.fillStyle = '#00ff88';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('EXIT', this.endPoint.x, this.endPoint.y - 60);
        
        ctx.restore();
    }
}

export function getLevelData(levelNumber) {
    return new Level(levelNumber);
}

export default Level;
