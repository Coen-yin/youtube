// Enemies Module - Complete Enemy System with 5 Types

import Utils from './utils.js';

// Base Enemy Class
class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 20;
        this.height = 30;
        this.velocityX = 0;
        this.velocityY = 0;
        this.gravity = 0.6;
        this.health = 30;
        this.maxHealth = 30;
        this.damage = 10;
        this.moveSpeed = 2;
        this.direction = -1;
        this.state = 'patrol'; // patrol, chase, attack, hurt, dead
        this.detectionRange = 200;
        this.attackRange = 40;
        this.attackCooldown = 0;
        this.attackRate = 1.5;
        this.onGround = false;
        this.invincible = false;
        this.invincibleTime = 0;
        this.animationFrame = 0;
        this.animationTime = 0;
        this.color = '#ff4444';
        this.xpReward = 10;
        this.coinReward = 5;
        this.patrolDistance = 100;
        this.startX = x;
    }

    update(deltaTime, player, collision, platforms) {
        if (this.state === 'dead') return;
        
        this.updateTimers(deltaTime);
        this.updateAI(player);
        this.applyPhysics(deltaTime);
        this.handleCollisions(collision, platforms);
        this.updateAnimation(deltaTime);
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
    }

    updateAI(player) {
        const distance = Utils.distance(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        if (distance < this.attackRange && this.attackCooldown <= 0) {
            this.state = 'attack';
            this.attack();
        } else if (distance < this.detectionRange) {
            this.state = 'chase';
            this.chase(player);
        } else {
            this.state = 'patrol';
            this.patrol();
        }
    }

    patrol() {
        if (Math.abs(this.x - this.startX) > this.patrolDistance) {
            this.direction *= -1;
        }
        this.velocityX = this.direction * this.moveSpeed * 0.5;
    }

    chase(player) {
        const playerCenter = player.x + player.width / 2;
        const enemyCenter = this.x + this.width / 2;
        
        if (playerCenter < enemyCenter) {
            this.direction = -1;
        } else {
            this.direction = 1;
        }
        
        this.velocityX = this.direction * this.moveSpeed;
    }

    attack() {
        this.attackCooldown = this.attackRate;
        this.velocityX = 0;
    }

    applyPhysics(deltaTime) {
        this.velocityY += this.gravity;
        this.x += this.velocityX * deltaTime * 60;
        this.y += this.velocityY * deltaTime * 60;
    }

    handleCollisions(collision, platforms) {
        this.onGround = false;
        
        for (const platform of platforms) {
            if (collision.checkAABB(this, platform)) {
                collision.resolvePlatformCollision(this, platform);
                if (this.velocityY >= 0 && this.y + this.height <= platform.y + 10) {
                    this.onGround = true;
                }
            }
        }
    }

    updateAnimation(deltaTime) {
        this.animationTime += deltaTime;
        if (this.animationTime >= 0.2) {
            this.animationTime = 0;
            this.animationFrame++;
        }
    }

    takeDamage(amount) {
        if (this.invincible || this.state === 'dead') return false;
        
        this.health -= amount;
        this.invincibleTime = 0.1;
        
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
            x: this.direction > 0 ? this.x + this.width : this.x - this.attackRange,
            y: this.y,
            width: this.attackRange,
            height: this.height
        };
    }

    draw(ctx, camera) {
        if (this.state === 'dead') return;
        
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        
        if (this.invincible && Math.floor(this.invincibleTime * 20) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        this.drawEnemy(ctx);
        this.drawHealthBar(ctx);
        
        ctx.restore();
    }

    drawEnemy(ctx) {
        const x = this.x + this.width / 2;
        const y = this.y;
        
        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        
        // Head
        ctx.beginPath();
        ctx.arc(x, y + 6, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Body
        ctx.beginPath();
        ctx.moveTo(x, y + 11);
        ctx.lineTo(x, y + 20);
        ctx.stroke();
        
        // Arms
        ctx.beginPath();
        ctx.moveTo(x, y + 14);
        ctx.lineTo(x - 6, y + 18);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x, y + 14);
        ctx.lineTo(x + 6, y + 18);
        ctx.stroke();
        
        // Legs
        const legOffset = Math.sin(this.animationFrame) * 5;
        ctx.beginPath();
        ctx.moveTo(x, y + 20);
        ctx.lineTo(x - 4, y + 30 + legOffset);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x, y + 20);
        ctx.lineTo(x + 4, y + 30 - legOffset);
        ctx.stroke();
    }

    drawHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 4;
        const barX = this.x;
        const barY = this.y - 8;
        
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Health
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#00ff88' : healthPercent > 0.25 ? '#ffaa00' : '#ff4444';
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
    }
}

// Melee Enemy - Basic enemy that chases and attacks
export class MeleeEnemy extends Enemy {
    constructor(x, y) {
        super(x, y, 'melee');
        this.health = 30;
        this.maxHealth = 30;
        this.damage = 10;
        this.moveSpeed = 2.5;
        this.attackRate = 1.5;
        this.color = '#ff4444';
        this.xpReward = 10;
        this.coinReward = 5;
    }
}

// Ranged Enemy - Shoots projectiles from distance
export class RangedEnemy extends Enemy {
    constructor(x, y) {
        super(x, y, 'ranged');
        this.health = 20;
        this.maxHealth = 20;
        this.damage = 8;
        this.moveSpeed = 1.5;
        this.attackRate = 2;
        this.attackRange = 150;
        this.detectionRange = 250;
        this.color = '#ff8800';
        this.xpReward = 15;
        this.coinReward = 8;
        this.projectiles = [];
        this.keepDistance = 120;
    }

    updateAI(player) {
        const distance = Utils.distance(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        if (distance < this.keepDistance) {
            // Back away
            this.state = 'retreat';
            const playerCenter = player.x + player.width / 2;
            const enemyCenter = this.x + this.width / 2;
            this.direction = playerCenter < enemyCenter ? 1 : -1;
            this.velocityX = this.direction * this.moveSpeed;
        } else if (distance < this.attackRange && this.attackCooldown <= 0) {
            this.state = 'attack';
            this.attack(player);
        } else if (distance < this.detectionRange) {
            this.state = 'chase';
            this.chase(player);
        } else {
            this.state = 'patrol';
            this.patrol();
        }
    }

    attack(player) {
        this.attackCooldown = this.attackRate;
        this.velocityX = 0;
        
        // Create projectile
        const angle = Utils.angleBetween(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        this.projectiles.push({
            x: this.x + this.width / 2,
            y: this.y + this.height / 2,
            velocityX: Math.cos(angle) * 5,
            velocityY: Math.sin(angle) * 5,
            damage: this.damage,
            lifetime: 3
        });
    }

    update(deltaTime, player, collision, platforms) {
        super.update(deltaTime, player, collision, platforms);
        
        // Update projectiles
        this.projectiles = this.projectiles.filter(proj => {
            proj.x += proj.velocityX * deltaTime * 60;
            proj.y += proj.velocityY * deltaTime * 60;
            proj.lifetime -= deltaTime;
            return proj.lifetime > 0;
        });
    }

    draw(ctx, camera) {
        super.draw(ctx, camera);
        
        // Draw projectiles
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        ctx.fillStyle = '#ff8800';
        
        this.projectiles.forEach(proj => {
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, 4, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.restore();
    }
}

// Flying Enemy - Flies in the air, swoops down to attack
export class FlyingEnemy extends Enemy {
    constructor(x, y) {
        super(x, y, 'flying');
        this.health = 15;
        this.maxHealth = 15;
        this.damage = 12;
        this.moveSpeed = 3;
        this.attackRate = 2;
        this.color = '#00aaff';
        this.xpReward = 12;
        this.coinReward = 6;
        this.flyHeight = y;
        this.swoopSpeed = 8;
        this.gravity = 0; // Flying enemies don't use gravity
        this.isSwooping = false;
        this.swoopCooldown = 0;
    }

    updateAI(player) {
        const distance = Utils.distance(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        if (this.swoopCooldown > 0) {
            this.swoopCooldown -= 0.016;
        }
        
        if (distance < this.detectionRange && !this.isSwooping && this.swoopCooldown <= 0) {
            this.isSwooping = true;
            this.state = 'attack';
        } else if (this.isSwooping) {
            this.swoop(player);
        } else {
            this.state = 'patrol';
            this.flyPatrol();
        }
    }

    flyPatrol() {
        // Hover and move in sine wave
        if (Math.abs(this.x - this.startX) > this.patrolDistance) {
            this.direction *= -1;
        }
        this.velocityX = this.direction * this.moveSpeed * 0.5;
        this.velocityY = Math.sin(this.animationTime * 3) * 2;
    }

    swoop(player) {
        const angle = Utils.angleBetween(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        this.velocityX = Math.cos(angle) * this.swoopSpeed;
        this.velocityY = Math.sin(angle) * this.swoopSpeed;
        
        // End swoop if far from player or back at fly height
        if (this.y < this.flyHeight - 50 || 
            Utils.distance(this.x, this.y, player.x, player.y) > 300) {
            this.isSwooping = false;
            this.swoopCooldown = 3;
            this.velocityY = -2;
        }
    }

    applyPhysics(deltaTime) {
        this.x += this.velocityX * deltaTime * 60;
        this.y += this.velocityY * deltaTime * 60;
        
        // Return to fly height when not swooping
        if (!this.isSwooping && this.y > this.flyHeight) {
            this.velocityY = -1;
        } else if (!this.isSwooping && this.y < this.flyHeight) {
            this.velocityY = 1;
        }
    }
}

// Heavy Enemy - Slow but high health and damage
export class HeavyEnemy extends Enemy {
    constructor(x, y) {
        super(x, y, 'heavy');
        this.health = 80;
        this.maxHealth = 80;
        this.damage = 20;
        this.moveSpeed = 1;
        this.attackRate = 2;
        this.width = 30;
        this.height = 45;
        this.color = '#8800ff';
        this.xpReward = 25;
        this.coinReward = 15;
        this.smashAttack = false;
        this.smashCooldown = 0;
    }

    updateAI(player) {
        super.updateAI(player);
        
        if (this.smashCooldown > 0) {
            this.smashCooldown -= 0.016;
        }
        
        const distance = Utils.distance(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        if (distance < this.attackRange * 1.5 && this.smashCooldown <= 0 && this.onGround) {
            this.smashAttack = true;
            this.smashCooldown = 4;
        }
    }

    attack() {
        super.attack();
        if (this.smashAttack) {
            this.smashAttack = false;
            // Ground smash creates shockwave
        }
    }

    drawEnemy(ctx) {
        const x = this.x + this.width / 2;
        const y = this.y;
        
        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color;
        ctx.lineWidth = 4; // Thicker lines for heavy enemy
        ctx.lineCap = 'round';
        
        // Large head
        ctx.beginPath();
        ctx.arc(x, y + 8, 7, 0, Math.PI * 2);
        ctx.fill();
        
        // Thick body
        ctx.beginPath();
        ctx.moveTo(x, y + 15);
        ctx.lineTo(x, y + 30);
        ctx.stroke();
        
        // Arms
        ctx.beginPath();
        ctx.moveTo(x, y + 20);
        ctx.lineTo(x - 10, y + 25);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x, y + 20);
        ctx.lineTo(x + 10, y + 25);
        ctx.stroke();
        
        // Legs
        ctx.beginPath();
        ctx.moveTo(x, y + 30);
        ctx.lineTo(x - 8, y + 45);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x, y + 30);
        ctx.lineTo(x + 8, y + 45);
        ctx.stroke();
    }
}

// Enemy Factory
export function createEnemy(type, x, y) {
    switch(type) {
        case 'melee':
            return new MeleeEnemy(x, y);
        case 'ranged':
            return new RangedEnemy(x, y);
        case 'flying':
            return new FlyingEnemy(x, y);
        case 'heavy':
            return new HeavyEnemy(x, y);
        default:
            return new MeleeEnemy(x, y);
    }
}

export { Enemy };
export default { MeleeEnemy, RangedEnemy, FlyingEnemy, HeavyEnemy, createEnemy };
