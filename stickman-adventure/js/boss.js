// Boss Module - Epic Boss Fight with Multiple Phases

import Utils from './utils.js';

export class Boss {
    constructor(x, y, bossType = 1) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 80;
        this.velocityX = 0;
        this.velocityY = 0;
        this.gravity = 0.6;
        this.onGround = false;
        
        // Boss stats
        this.maxHealth = 500;
        this.health = this.maxHealth;
        this.damage = 25;
        this.moveSpeed = 3;
        this.direction = -1;
        
        // Boss state
        this.phase = 1; // 1, 2, 3
        this.state = 'idle'; // idle, move, attack, special, hurt, dead
        this.invincible = false;
        this.invincibleTime = 0;
        
        // Attack patterns
        this.attackCooldown = 0;
        this.attackPattern = 0;
        this.attackPatterns = [
            { name: 'charge', cooldown: 3, duration: 1 },
            { name: 'smash', cooldown: 4, duration: 1.5 },
            { name: 'projectile', cooldown: 2.5, duration: 0.5 },
            { name: 'summon', cooldown: 8, duration: 2 }
        ];
        
        // Special abilities
        this.canCharge = true;
        this.isCharging = false;
        this.chargeSpeed = 10;
        this.chargeDuration = 0;
        this.projectiles = [];
        this.summonedEnemies = [];
        
        // Animation
        this.animationTime = 0;
        this.animationFrame = 0;
        this.flashTime = 0;
        
        // Phase thresholds
        this.phaseThresholds = [
            { phase: 1, healthPercent: 1.0 },
            { phase: 2, healthPercent: 0.66 },
            { phase: 3, healthPercent: 0.33 }
        ];
        
        // Visual
        this.color = '#ff0000';
        this.glowIntensity = 0;
        
        // Rewards
        this.xpReward = 200;
        this.coinReward = 100;
        
        // Boss type specific
        this.bossType = bossType;
        this.name = this.getBossName(bossType);
        this.setupBossType(bossType);
    }

    getBossName(type) {
        const names = {
            1: 'Shadow Lord',
            2: 'Crimson Titan',
            3: 'Void Master'
        };
        return names[type] || 'Boss';
    }

    setupBossType(type) {
        // Customize boss based on type
        switch(type) {
            case 1:
                this.color = '#660000';
                this.maxHealth = 400;
                break;
            case 2:
                this.color = '#cc0000';
                this.maxHealth = 600;
                this.damage = 30;
                break;
            case 3:
                this.color = '#440044';
                this.maxHealth = 800;
                this.damage = 35;
                this.moveSpeed = 4;
                break;
        }
        this.health = this.maxHealth;
    }

    update(deltaTime, player, collision, platforms) {
        if (this.state === 'dead') return;
        
        this.updateTimers(deltaTime);
        this.updatePhase();
        this.updateAI(player);
        this.updateAbilities(deltaTime, player);
        this.applyPhysics(deltaTime);
        this.handleCollisions(collision, platforms);
        this.updateAnimation(deltaTime);
        this.updateProjectiles(deltaTime, player);
    }

    updateTimers(deltaTime) {
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        if (this.invincibleTime > 0) {
            this.invincibleTime -= deltaTime;
            this.invincible = true;
        } else {
            this.invincible = false;
        }
        
        if (this.flashTime > 0) {
            this.flashTime -= deltaTime;
        }
        
        if (this.chargeDuration > 0) {
            this.chargeDuration -= deltaTime;
            if (this.chargeDuration <= 0) {
                this.isCharging = false;
            }
        }
    }

    updatePhase() {
        const healthPercent = this.health / this.maxHealth;
        
        if (healthPercent <= 0.33 && this.phase < 3) {
            this.phase = 3;
            this.onPhaseChange();
        } else if (healthPercent <= 0.66 && this.phase < 2) {
            this.phase = 2;
            this.onPhaseChange();
        }
    }

    onPhaseChange() {
        this.invincibleTime = 2;
        this.glowIntensity = 1;
        this.moveSpeed += 0.5;
        this.damage += 5;
        
        // Heal a bit
        this.health = Math.min(this.maxHealth, this.health + 50);
    }

    updateAI(player) {
        if (this.isCharging) return;
        
        const distance = Utils.distance(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        // Choose attack pattern
        if (this.attackCooldown <= 0 && distance < 300) {
            this.chooseAttackPattern(distance, player);
        } else if (distance > 100) {
            this.state = 'move';
            this.moveTowardsPlayer(player);
        } else {
            this.state = 'idle';
            this.velocityX *= 0.8;
        }
    }

    chooseAttackPattern(distance, player) {
        let pattern;
        
        if (distance < 80 && this.phase >= 2) {
            pattern = this.attackPatterns[1]; // Smash
        } else if (distance > 150 && this.phase >= 1) {
            pattern = this.attackPatterns[2]; // Projectile
        } else if (this.phase >= 3 && Math.random() < 0.2) {
            pattern = this.attackPatterns[3]; // Summon
        } else {
            pattern = this.attackPatterns[0]; // Charge
        }
        
        this.executeAttack(pattern, player);
    }

    executeAttack(pattern, player) {
        this.state = 'attack';
        this.attackCooldown = pattern.cooldown;
        
        switch(pattern.name) {
            case 'charge':
                this.startCharge(player);
                break;
            case 'smash':
                this.smashAttack();
                break;
            case 'projectile':
                this.shootProjectile(player);
                break;
            case 'summon':
                this.summonMinions();
                break;
        }
    }

    startCharge(player) {
        this.isCharging = true;
        this.chargeDuration = 1;
        
        const playerCenter = player.x + player.width / 2;
        const bossCenter = this.x + this.width / 2;
        this.direction = playerCenter > bossCenter ? 1 : -1;
        
        this.velocityX = this.direction * this.chargeSpeed;
    }

    smashAttack() {
        this.velocityY = -8;
        this.velocityX = 0;
    }

    shootProjectile(player) {
        const angle = Utils.angleBetween(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        // Shoot multiple projectiles in phase 2+
        const projectileCount = this.phase >= 2 ? 3 : 1;
        const spreadAngle = this.phase >= 2 ? Math.PI / 6 : 0;
        
        for (let i = 0; i < projectileCount; i++) {
            const offsetAngle = angle + (i - (projectileCount - 1) / 2) * spreadAngle;
            
            this.projectiles.push({
                x: this.x + this.width / 2,
                y: this.y + this.height / 2,
                velocityX: Math.cos(offsetAngle) * 6,
                velocityY: Math.sin(offsetAngle) * 6,
                damage: this.damage,
                radius: 8,
                lifetime: 5
            });
        }
    }

    summonMinions() {
        // Signal to spawn enemies nearby
        this.summonedEnemies.push({
            type: 'melee',
            x: this.x + Utils.random(-100, 100),
            y: this.y
        });
        
        if (this.phase >= 3) {
            this.summonedEnemies.push({
                type: 'ranged',
                x: this.x + Utils.random(-150, 150),
                y: this.y
            });
        }
    }

    updateAbilities(deltaTime, player) {
        if (this.isCharging) {
            // Check collision with player during charge
            if (this.checkPlayerCollision(player)) {
                // Deal damage
                this.isCharging = false;
                this.chargeDuration = 0;
            }
        }
    }

    updateProjectiles(deltaTime, player) {
        this.projectiles = this.projectiles.filter(proj => {
            proj.x += proj.velocityX * deltaTime * 60;
            proj.y += proj.velocityY * deltaTime * 60;
            proj.lifetime -= deltaTime;
            
            // Check collision with player
            const dist = Utils.distance(
                proj.x, proj.y,
                player.x + player.width / 2,
                player.y + player.height / 2
            );
            
            if (dist < proj.radius + player.width / 2) {
                return false; // Remove projectile
            }
            
            return proj.lifetime > 0;
        });
    }

    moveTowardsPlayer(player) {
        const playerCenter = player.x + player.width / 2;
        const bossCenter = this.x + this.width / 2;
        
        this.direction = playerCenter > bossCenter ? 1 : -1;
        this.velocityX = this.direction * this.moveSpeed;
    }

    applyPhysics(deltaTime) {
        if (!this.isCharging) {
            this.velocityY += this.gravity;
        }
        
        this.x += this.velocityX * deltaTime * 60;
        this.y += this.velocityY * deltaTime * 60;
    }

    handleCollisions(collision, platforms) {
        this.onGround = false;
        
        for (const platform of platforms) {
            if (collision.checkAABB(this, platform)) {
                const side = collision.resolvePlatformCollision(this, platform);
                if (side === 'bottom') {
                    this.onGround = true;
                    if (this.state === 'attack' && this.velocityY >= 0) {
                        // Smash impact
                    }
                }
            }
        }
    }

    updateAnimation(deltaTime) {
        this.animationTime += deltaTime;
        if (this.animationTime >= 0.15) {
            this.animationTime = 0;
            this.animationFrame++;
        }
        
        if (this.glowIntensity > 0) {
            this.glowIntensity -= deltaTime;
        }
    }

    checkPlayerCollision(player) {
        return Utils.rectCollision(this, player.getHitbox());
    }

    takeDamage(amount) {
        if (this.invincible || this.state === 'dead') return false;
        
        this.health -= amount;
        this.flashTime = 0.1;
        this.invincibleTime = 0.05;
        
        if (this.health <= 0) {
            this.health = 0;
            this.die();
        }
        
        return amount;
    }

    die() {
        this.state = 'dead';
        this.velocityX = 0;
        this.velocityY = 0;
    }

    getAttackHitbox() {
        return {
            x: this.x - 20,
            y: this.y - 20,
            width: this.width + 40,
            height: this.height + 40
        };
    }

    draw(ctx, camera) {
        if (this.state === 'dead') return;
        
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        
        // Glow effect during phase change
        if (this.glowIntensity > 0) {
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 20 * this.glowIntensity;
        }
        
        // Flash when hit
        if (this.flashTime > 0) {
            ctx.globalAlpha = 0.5;
        }
        
        // Draw boss
        this.drawBoss(ctx);
        
        // Draw projectiles
        this.drawProjectiles(ctx);
        
        ctx.restore();
    }

    drawBoss(ctx) {
        const x = this.x + this.width / 2;
        const y = this.y;
        
        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        
        // Large intimidating head
        ctx.beginPath();
        ctx.arc(x, y + 15, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(x - 5, y + 12, 3, 0, Math.PI * 2);
        ctx.arc(x + 5, y + 12, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Body
        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(x, y + 27);
        ctx.lineTo(x, y + 55);
        ctx.stroke();
        
        // Arms
        const armAngle = Math.sin(this.animationFrame * 0.3) * 0.3;
        ctx.beginPath();
        ctx.moveTo(x, y + 35);
        ctx.lineTo(x - 20 + Math.cos(armAngle) * 5, y + 45 + Math.sin(armAngle) * 5);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x, y + 35);
        ctx.lineTo(x + 20 - Math.cos(armAngle) * 5, y + 45 - Math.sin(armAngle) * 5);
        ctx.stroke();
        
        // Legs
        ctx.beginPath();
        ctx.moveTo(x, y + 55);
        ctx.lineTo(x - 12, y + 80);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x, y + 55);
        ctx.lineTo(x + 12, y + 80);
        ctx.stroke();
        
        // Phase indicator (crown/spikes)
        if (this.phase >= 2) {
            ctx.strokeStyle = '#ffaa00';
            ctx.lineWidth = 3;
            for (let i = 0; i < 5; i++) {
                const angle = (i / 5) * Math.PI - Math.PI / 2;
                ctx.beginPath();
                ctx.moveTo(x + Math.cos(angle) * 12, y + 15 + Math.sin(angle) * 12);
                ctx.lineTo(x + Math.cos(angle) * 18, y + 15 + Math.sin(angle) * 18);
                ctx.stroke();
            }
        }
    }

    drawProjectiles(ctx) {
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        
        this.projectiles.forEach(proj => {
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.shadowBlur = 0;
    }

    getHealthPercent() {
        return this.health / this.maxHealth;
    }

    getSummonedEnemies() {
        const enemies = [...this.summonedEnemies];
        this.summonedEnemies = [];
        return enemies;
    }
}

export default Boss;
