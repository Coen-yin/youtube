// Player Module - Complete Player Implementation

import Utils from './utils.js';

export class Player {
    constructor(x, y, gameData) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 40;
        
        // Physics
        this.velocityX = 0;
        this.velocityY = 0;
        this.gravity = 0.6;
        this.friction = 0.8;
        this.onGround = false;
        
        // Movement
        this.moveSpeed = 5 + (gameData?.upgrades?.moveSpeed || 0);
        this.jumpPower = -12 - (gameData?.upgrades?.jumpPower || 0) * 0.5;
        this.maxJumps = 2;
        this.jumpsRemaining = this.maxJumps;
        this.dashSpeed = 15;
        this.dashDuration = 0.15;
        this.dashCooldown = 1;
        
        // Combat
        this.maxHealth = gameData?.upgrades?.maxHealth || 100;
        this.health = this.maxHealth;
        this.attackDamage = 10 + (gameData?.upgrades?.attackDamage || 0);
        this.defense = gameData?.upgrades?.defense || 0;
        this.attackRange = 40;
        this.attackWidth = 30;
        this.attackHeight = 30;
        this.isAttacking = false;
        this.attackCooldown = 0;
        this.attackDuration = 0.3;
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboTimeout = 1;
        
        // States
        this.state = 'idle'; // idle, walk, run, jump, fall, attack, slide, hurt, dead
        this.direction = 1; // 1 = right, -1 = left
        this.invincible = false;
        this.invincibleTime = 0;
        this.invincibleDuration = 1;
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashCooldownTimer = 0;
        this.isSliding = false;
        this.slideTimer = 0;
        this.slideDuration = 0.5;
        
        // Animation
        this.animationTime = 0;
        this.animationFrame = 0;
        
        // XP and Level
        this.level = gameData?.playerLevel || 1;
        this.xp = gameData?.playerXP || 0;
        this.coins = gameData?.coins || 0;
        
        // Abilities
        this.abilities = gameData?.unlockedAbilities || [];
        this.abilityCooldowns = {};
        
        // Stats
        this.kills = 0;
        this.coinsCollected = 0;
        this.damageDealt = 0;
        
        // Skin
        this.skin = gameData?.equippedSkin || 'default';
        this.color = this.getSkinColor(this.skin);
    }

    update(deltaTime, controls, collision, platforms) {
        if (this.state === 'dead') return;
        
        // Update timers
        this.updateTimers(deltaTime);
        
        // Handle input
        this.handleInput(controls);
        
        // Apply physics
        this.applyPhysics(deltaTime);
        
        // Check collisions
        this.handleCollisions(collision, platforms);
        
        // Update state
        this.updateState();
        
        // Update animation
        this.updateAnimation(deltaTime);
        
        // Clamp velocity
        this.velocityX = Utils.clamp(this.velocityX, -15, 15);
        this.velocityY = Utils.clamp(this.velocityY, -20, 20);
    }

    updateTimers(deltaTime) {
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        if (this.comboTimer > 0) {
            this.comboTimer -= deltaTime;
            if (this.comboTimer <= 0) {
                this.comboCount = 0;
            }
        }
        
        if (this.invincibleTime > 0) {
            this.invincibleTime -= deltaTime;
            this.invincible = true;
        } else {
            this.invincible = false;
        }
        
        if (this.dashTimer > 0) {
            this.dashTimer -= deltaTime;
            if (this.dashTimer <= 0) {
                this.isDashing = false;
            }
        }
        
        if (this.dashCooldownTimer > 0) {
            this.dashCooldownTimer -= deltaTime;
        }
        
        if (this.slideTimer > 0) {
            this.slideTimer -= deltaTime;
            if (this.slideTimer <= 0) {
                this.isSliding = false;
            }
        }
        
        // Update ability cooldowns
        Object.keys(this.abilityCooldowns).forEach(ability => {
            if (this.abilityCooldowns[ability] > 0) {
                this.abilityCooldowns[ability] -= deltaTime;
            }
        });
    }

    handleInput(controls) {
        if (this.isDashing || this.isSliding || this.isAttacking) return;
        
        // Horizontal movement
        const input = controls.getHorizontalInput();
        if (input !== 0) {
            this.velocityX = input * this.moveSpeed;
            this.direction = input;
        } else {
            this.velocityX *= this.friction;
        }
        
        // Slide on down
        if (controls.isPressed('down') && this.onGround && Math.abs(this.velocityX) > 3) {
            this.startSlide();
        }
    }

    applyPhysics(deltaTime) {
        if (!this.isDashing) {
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
                    this.jumpsRemaining = this.maxJumps;
                }
            }
        }
    }

    updateState() {
        if (this.isAttacking) {
            this.state = 'attack';
        } else if (this.isSliding) {
            this.state = 'slide';
        } else if (!this.onGround) {
            this.state = this.velocityY < 0 ? 'jump' : 'fall';
        } else if (Math.abs(this.velocityX) > 0.5) {
            this.state = Math.abs(this.velocityX) > 7 ? 'run' : 'walk';
        } else {
            this.state = 'idle';
        }
    }

    updateAnimation(deltaTime) {
        this.animationTime += deltaTime;
        
        const speeds = {
            idle: 0.5,
            walk: 0.15,
            run: 0.1,
            jump: 0.2,
            fall: 0.2,
            attack: 0.1,
            slide: 0.15
        };
        
        const speed = speeds[this.state] || 0.2;
        
        if (this.animationTime >= speed) {
            this.animationTime = 0;
            this.animationFrame++;
        }
    }

    jump() {
        if (this.jumpsRemaining > 0 && !this.isDashing && !this.isSliding) {
            this.velocityY = this.jumpPower;
            this.jumpsRemaining--;
            this.onGround = false;
            return this.jumpsRemaining < this.maxJumps ? 'doubleJump' : 'jump';
        }
        return null;
    }

    attack() {
        if (this.attackCooldown <= 0 && !this.isDashing && !this.isSliding) {
            this.isAttacking = true;
            this.attackCooldown = this.attackDuration;
            this.comboCount++;
            this.comboTimer = this.comboTimeout;
            
            if (this.comboCount > 3) {
                this.comboCount = 1;
            }
            
            // Stop horizontal movement during attack
            this.velocityX *= 0.3;
            
            return true;
        }
        return false;
    }

    getAttackHitbox() {
        return {
            x: this.direction > 0 ? this.x + this.width : this.x - this.attackWidth,
            y: this.y + (this.height - this.attackHeight) / 2,
            width: this.attackWidth,
            height: this.attackHeight
        };
    }

    getAttackDamage() {
        const comboMultiplier = [1, 1.2, 1.5][this.comboCount - 1] || 1;
        return Math.floor(this.attackDamage * comboMultiplier);
    }

    startSlide() {
        if (!this.isSliding) {
            this.isSliding = true;
            this.slideTimer = this.slideDuration;
            this.height = 20; // Duck down
            this.velocityX = this.direction * 10;
        }
    }

    dash() {
        if (this.dashCooldownTimer <= 0 && this.abilities.includes('dash')) {
            this.isDashing = true;
            this.dashTimer = this.dashDuration;
            this.dashCooldownTimer = this.dashCooldown;
            this.velocityX = this.direction * this.dashSpeed;
            this.velocityY = 0;
            this.invincible = true;
            this.invincibleTime = this.dashDuration;
            return true;
        }
        return false;
    }

    useSpecialAbility() {
        if (this.abilities.includes('special') && 
            (!this.abilityCooldowns['special'] || this.abilityCooldowns['special'] <= 0)) {
            this.abilityCooldowns['special'] = 5;
            // Special ability effect (e.g., area attack)
            return {
                type: 'special',
                x: this.x + this.width / 2,
                y: this.y + this.height / 2,
                radius: 80,
                damage: this.attackDamage * 2
            };
        }
        return null;
    }

    takeDamage(amount) {
        if (this.invincible || this.state === 'dead') return false;
        
        const actualDamage = Math.max(1, amount - this.defense);
        this.health -= actualDamage;
        this.invincibleTime = this.invincibleDuration;
        
        if (this.health <= 0) {
            this.health = 0;
            this.die();
        }
        
        return actualDamage;
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    die() {
        this.state = 'dead';
        this.velocityX = 0;
        this.velocityY = 0;
    }

    addXP(amount) {
        this.xp += amount;
    }

    addCoins(amount) {
        this.coins += amount;
        this.coinsCollected += amount;
    }

    getSkinColor(skin) {
        const colors = {
            default: '#ffffff',
            red: '#ff4444',
            blue: '#00d4ff',
            green: '#00ff88',
            purple: '#ff00ff',
            gold: '#ffd700',
            shadow: '#333333',
            rainbow: '#ff00ff'
        };
        return colors[skin] || colors.default;
    }

    draw(ctx, camera) {
        ctx.save();
        
        // Translate for camera
        ctx.translate(-camera.x, -camera.y);
        
        // Flash white when invincible
        if (this.invincible && Math.floor(this.invincibleTime * 10) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x + this.width / 2, this.y + this.height + 2, 
                   this.width / 2, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw stickman
        this.drawStickman(ctx);
        
        // Draw attack hitbox (debug)
        if (this.isAttacking && this.attackCooldown > this.attackDuration * 0.6) {
            const hitbox = this.getAttackHitbox();
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
            ctx.lineWidth = 2;
            ctx.strokeRect(hitbox.x, hitbox.y, hitbox.width, hitbox.height);
        }
        
        ctx.restore();
    }

    drawStickman(ctx) {
        const x = this.x + this.width / 2;
        const y = this.y;
        const height = this.isSliding ? 20 : this.height;
        
        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        // Head
        ctx.beginPath();
        ctx.arc(x, y + 8, 6, 0, Math.PI * 2);
        ctx.fill();
        
        if (!this.isSliding) {
            // Body
            ctx.beginPath();
            ctx.moveTo(x, y + 14);
            ctx.lineTo(x, y + 28);
            ctx.stroke();
            
            // Arms (animated based on state)
            const armOffset = this.state === 'walk' || this.state === 'run' ? 
                             Math.sin(this.animationFrame) * 10 : 0;
            
            if (this.isAttacking) {
                // Attacking arm
                ctx.beginPath();
                ctx.moveTo(x, y + 18);
                ctx.lineTo(x + this.direction * 15, y + 18);
                ctx.stroke();
                
                // Other arm
                ctx.beginPath();
                ctx.moveTo(x, y + 18);
                ctx.lineTo(x - this.direction * 8, y + 22);
                ctx.stroke();
            } else {
                // Left arm
                ctx.beginPath();
                ctx.moveTo(x, y + 18);
                ctx.lineTo(x - 8, y + 24 + armOffset);
                ctx.stroke();
                
                // Right arm
                ctx.beginPath();
                ctx.moveTo(x, y + 18);
                ctx.lineTo(x + 8, y + 24 - armOffset);
                ctx.stroke();
            }
            
            // Legs (animated)
            const legOffset = this.state === 'walk' || this.state === 'run' ? 
                             Math.sin(this.animationFrame) * 12 : 0;
            
            if (this.onGround) {
                // Left leg
                ctx.beginPath();
                ctx.moveTo(x, y + 28);
                ctx.lineTo(x - 6, y + height + legOffset);
                ctx.stroke();
                
                // Right leg
                ctx.beginPath();
                ctx.moveTo(x, y + 28);
                ctx.lineTo(x + 6, y + height - legOffset);
                ctx.stroke();
            } else {
                // Jumping pose
                ctx.beginPath();
                ctx.moveTo(x, y + 28);
                ctx.lineTo(x - 8, y + 35);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.moveTo(x, y + 28);
                ctx.lineTo(x + 8, y + 35);
                ctx.stroke();
            }
        } else {
            // Sliding pose
            ctx.beginPath();
            ctx.moveTo(x, y + 14);
            ctx.lineTo(x + this.direction * 10, y + 14);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(x, y + 14);
            ctx.lineTo(x + this.direction * 8, y + 20);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(x, y + 14);
            ctx.lineTo(x - this.direction * 8, y + 10);
            ctx.stroke();
        }
    }

    getHitbox() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.isSliding ? 20 : this.height
        };
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.velocityX = 0;
        this.velocityY = 0;
        this.health = this.maxHealth;
        this.state = 'idle';
        this.invincible = false;
        this.invincibleTime = 0;
    }
}

export default Player;
