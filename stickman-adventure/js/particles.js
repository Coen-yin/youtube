// Particles Module - Particle Effects System

import Utils from './utils.js';

export class Particle {
    constructor(x, y, color, size, velocityX, velocityY, lifetime, type = 'circle') {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = size;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.lifetime = lifetime;
        this.maxLifetime = lifetime;
        this.type = type;
        this.opacity = 1;
        this.rotation = 0;
        this.rotationSpeed = Utils.random(-5, 5);
        this.gravity = 0.2;
    }

    update(deltaTime) {
        this.x += this.velocityX * deltaTime * 60;
        this.y += this.velocityY * deltaTime * 60;
        this.velocityY += this.gravity;
        this.rotation += this.rotationSpeed;
        this.lifetime -= deltaTime;
        this.opacity = this.lifetime / this.maxLifetime;
        
        return this.lifetime > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);
        
        if (this.type === 'circle') {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'square') {
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else if (this.type === 'star') {
            ctx.fillStyle = this.color;
            this.drawStar(ctx, 0, 0, 5, this.size, this.size / 2);
        }
        
        ctx.restore();
    }

    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }
}

export class ParticleSystem {
    constructor() {
        this.particles = [];
        this.enabled = true;
    }

    update(deltaTime) {
        if (!this.enabled) return;
        
        this.particles = this.particles.filter(particle => particle.update(deltaTime));
    }

    draw(ctx) {
        if (!this.enabled) return;
        
        this.particles.forEach(particle => particle.draw(ctx));
    }

    addParticle(particle) {
        if (this.enabled) {
            this.particles.push(particle);
        }
    }

    // Create explosion effect
    createExplosion(x, y, color = '#ff4444', count = 20) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = Utils.random(2, 6);
            const velocityX = Math.cos(angle) * speed;
            const velocityY = Math.sin(angle) * speed;
            const size = Utils.random(2, 5);
            const lifetime = Utils.random(0.3, 0.8);
            
            this.addParticle(new Particle(x, y, color, size, velocityX, velocityY, lifetime, 'circle'));
        }
    }

    // Create jump dust
    createJumpDust(x, y) {
        for (let i = 0; i < 8; i++) {
            const velocityX = Utils.random(-2, 2);
            const velocityY = Utils.random(-1, 1);
            const size = Utils.random(2, 4);
            const lifetime = Utils.random(0.2, 0.4);
            const color = Utils.randomElement(['#ffffff', '#aaaaaa', '#cccccc']);
            
            this.addParticle(new Particle(x, y, color, size, velocityX, velocityY, lifetime, 'circle'));
        }
    }

    // Create landing dust
    createLandingDust(x, y, width) {
        for (let i = 0; i < 12; i++) {
            const offsetX = Utils.random(-width / 2, width / 2);
            const velocityX = Utils.random(-3, 3);
            const velocityY = Utils.random(-2, -0.5);
            const size = Utils.random(2, 5);
            const lifetime = Utils.random(0.3, 0.6);
            const color = Utils.randomElement(['#ffffff', '#aaaaaa', '#cccccc']);
            
            this.addParticle(new Particle(x + offsetX, y, color, size, velocityX, velocityY, lifetime, 'circle'));
        }
    }

    // Create attack slash
    createAttackSlash(x, y, direction) {
        for (let i = 0; i < 15; i++) {
            const angle = Utils.random(-Math.PI / 4, Math.PI / 4);
            const speed = Utils.random(3, 8);
            const velocityX = Math.cos(angle) * speed * direction;
            const velocityY = Math.sin(angle) * speed;
            const size = Utils.random(3, 6);
            const lifetime = Utils.random(0.2, 0.4);
            const color = Utils.randomElement(['#00d4ff', '#00aaff', '#0088ff']);
            
            this.addParticle(new Particle(x, y, color, size, velocityX, velocityY, lifetime, 'square'));
        }
    }

    // Create hit impact
    createHitImpact(x, y) {
        for (let i = 0; i < 12; i++) {
            const angle = (Math.PI * 2 * i) / 12;
            const speed = Utils.random(3, 7);
            const velocityX = Math.cos(angle) * speed;
            const velocityY = Math.sin(angle) * speed;
            const size = Utils.random(3, 6);
            const lifetime = Utils.random(0.2, 0.5);
            const color = Utils.randomElement(['#ff4444', '#ff6666', '#ff8888']);
            
            this.addParticle(new Particle(x, y, color, size, velocityX, velocityY, lifetime, 'circle'));
        }
    }

    // Create coin collect effect
    createCoinCollect(x, y) {
        for (let i = 0; i < 10; i++) {
            const angle = (Math.PI * 2 * i) / 10;
            const speed = Utils.random(2, 5);
            const velocityX = Math.cos(angle) * speed;
            const velocityY = Math.sin(angle) * speed - 3;
            const size = Utils.random(2, 4);
            const lifetime = Utils.random(0.4, 0.7);
            const color = Utils.randomElement(['#ffaa00', '#ffd700', '#ffcc00']);
            
            this.addParticle(new Particle(x, y, color, size, velocityX, velocityY, lifetime, 'star'));
        }
    }

    // Create star collect effect
    createStarCollect(x, y) {
        for (let i = 0; i < 15; i++) {
            const angle = (Math.PI * 2 * i) / 15;
            const speed = Utils.random(3, 7);
            const velocityX = Math.cos(angle) * speed;
            const velocityY = Math.sin(angle) * speed - 4;
            const size = Utils.random(3, 6);
            const lifetime = Utils.random(0.5, 0.9);
            const color = Utils.randomElement(['#ffff00', '#ffaa00', '#ffd700']);
            
            this.addParticle(new Particle(x, y, color, size, velocityX, velocityY, lifetime, 'star'));
        }
    }

    // Create heal effect
    createHealEffect(x, y, width, height) {
        for (let i = 0; i < 8; i++) {
            const offsetX = Utils.random(-width / 2, width / 2);
            const offsetY = Utils.random(-height / 2, height / 2);
            const velocityX = Utils.random(-1, 1);
            const velocityY = Utils.random(-3, -1);
            const size = Utils.random(3, 5);
            const lifetime = Utils.random(0.5, 1);
            const color = Utils.randomElement(['#00ff88', '#00ffaa', '#00ffcc']);
            
            this.addParticle(new Particle(x + offsetX, y + offsetY, color, size, velocityX, velocityY, lifetime, 'circle'));
        }
    }

    // Create level up effect
    createLevelUpEffect(x, y, width, height) {
        for (let i = 0; i < 30; i++) {
            const offsetX = Utils.random(-width / 2, width / 2);
            const offsetY = Utils.random(-height, 0);
            const velocityX = Utils.random(-2, 2);
            const velocityY = Utils.random(-5, -2);
            const size = Utils.random(3, 7);
            const lifetime = Utils.random(0.8, 1.5);
            const color = Utils.randomElement(['#00d4ff', '#ff00ff', '#00ff88']);
            
            this.addParticle(new Particle(x + offsetX, y + offsetY, color, size, velocityX, velocityY, lifetime, 'star'));
        }
    }

    // Create power-up effect
    createPowerUpEffect(x, y) {
        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 * i) / 20;
            const speed = Utils.random(2, 5);
            const velocityX = Math.cos(angle) * speed;
            const velocityY = Math.sin(angle) * speed - 2;
            const size = Utils.random(3, 6);
            const lifetime = Utils.random(0.6, 1.2);
            const color = Utils.randomElement(['#ff00ff', '#ff00aa', '#ff00cc']);
            
            this.addParticle(new Particle(x, y, color, size, velocityX, velocityY, lifetime, 'star'));
        }
    }

    // Create death effect
    createDeathEffect(x, y, width, height) {
        for (let i = 0; i < 40; i++) {
            const offsetX = Utils.random(-width / 2, width / 2);
            const offsetY = Utils.random(-height / 2, height / 2);
            const velocityX = Utils.random(-5, 5);
            const velocityY = Utils.random(-8, -2);
            const size = Utils.random(2, 6);
            const lifetime = Utils.random(0.8, 1.5);
            const color = Utils.randomElement(['#ff4444', '#ff0000', '#cc0000']);
            
            this.addParticle(new Particle(x + offsetX, y + offsetY, color, size, velocityX, velocityY, lifetime, 'circle'));
        }
    }

    // Create trail effect
    createTrail(x, y, color = '#00d4ff', size = 3) {
        const velocityX = Utils.random(-0.5, 0.5);
        const velocityY = Utils.random(-0.5, 0.5);
        const lifetime = Utils.random(0.2, 0.4);
        
        this.addParticle(new Particle(x, y, color, size, velocityX, velocityY, lifetime, 'circle'));
    }

    // Create checkpoint effect
    createCheckpointEffect(x, y, width, height) {
        for (let i = 0; i < 25; i++) {
            const offsetX = Utils.random(-width / 2, width / 2);
            const velocityX = Utils.random(-2, 2);
            const velocityY = Utils.random(-6, -2);
            const size = Utils.random(3, 6);
            const lifetime = Utils.random(0.8, 1.5);
            const color = Utils.randomElement(['#00ff88', '#00ffaa', '#00cc88']);
            
            this.addParticle(new Particle(x + offsetX, y + height, color, size, velocityX, velocityY, lifetime, 'star'));
        }
    }

    // Create boss entrance effect
    createBossEntrance(x, y, width, height) {
        for (let i = 0; i < 50; i++) {
            const offsetX = Utils.random(-width / 2, width / 2);
            const offsetY = Utils.random(-height / 2, height / 2);
            const velocityX = Utils.random(-6, 6);
            const velocityY = Utils.random(-6, 6);
            const size = Utils.random(4, 8);
            const lifetime = Utils.random(1, 2);
            const color = Utils.randomElement(['#ff0000', '#ff4444', '#cc0000']);
            
            this.addParticle(new Particle(x + offsetX, y + offsetY, color, size, velocityX, velocityY, lifetime, 'circle'));
        }
    }

    // Clear all particles
    clear() {
        this.particles = [];
    }

    // Enable/disable particles
    setEnabled(enabled) {
        this.enabled = enabled;
        if (!enabled) {
            this.clear();
        }
    }

    // Get particle count
    getCount() {
        return this.particles.length;
    }
}

export default ParticleSystem;
