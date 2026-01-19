// Collision Module - Complete Collision Detection System

import Utils from './utils.js';

export class Collision {
    constructor() {
        this.broadphaseGrid = new Map();
        this.cellSize = 64;
    }

    // Check AABB collision
    checkAABB(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    // Check circle collision
    checkCircle(circle1, circle2) {
        const dx = circle2.x - circle1.x;
        const dy = circle2.y - circle1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < circle1.radius + circle2.radius;
    }

    // Check point in rectangle
    pointInRect(x, y, rect) {
        return x >= rect.x && 
               x <= rect.x + rect.width && 
               y >= rect.y && 
               y <= rect.y + rect.height;
    }

    // Check circle vs rectangle
    circleVsRect(circle, rect) {
        const closestX = Utils.clamp(circle.x, rect.x, rect.x + rect.width);
        const closestY = Utils.clamp(circle.y, rect.y, rect.y + rect.height);
        
        const dx = circle.x - closestX;
        const dy = circle.y - closestY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        return distance < circle.radius;
    }

    // Get collision side (for platform collision)
    getCollisionSide(entity, platform) {
        const entityCenterX = entity.x + entity.width / 2;
        const entityCenterY = entity.y + entity.height / 2;
        const platformCenterX = platform.x + platform.width / 2;
        const platformCenterY = platform.y + platform.height / 2;
        
        const dx = entityCenterX - platformCenterX;
        const dy = entityCenterY - platformCenterY;
        
        const overlapX = (entity.width + platform.width) / 2 - Math.abs(dx);
        const overlapY = (entity.height + platform.height) / 2 - Math.abs(dy);
        
        if (overlapX < overlapY) {
            return dx > 0 ? 'left' : 'right';
        } else {
            return dy > 0 ? 'top' : 'bottom';
        }
    }

    // Resolve platform collision
    resolvePlatformCollision(entity, platform) {
        const side = this.getCollisionSide(entity, platform);
        
        switch(side) {
            case 'top':
                entity.y = platform.y + platform.height;
                entity.velocityY = Math.max(0, entity.velocityY);
                break;
            case 'bottom':
                entity.y = platform.y - entity.height;
                entity.velocityY = 0;
                entity.onGround = true;
                entity.jumpsRemaining = entity.maxJumps || 2;
                break;
            case 'left':
                entity.x = platform.x + platform.width;
                entity.velocityX = 0;
                break;
            case 'right':
                entity.x = platform.x - entity.width;
                entity.velocityX = 0;
                break;
        }
        
        return side;
    }

    // Check if entity is on ground
    checkGrounded(entity, platforms) {
        const checkRect = {
            x: entity.x + 2,
            y: entity.y + entity.height,
            width: entity.width - 4,
            height: 2
        };
        
        for (const platform of platforms) {
            if (this.checkAABB(checkRect, platform)) {
                return true;
            }
        }
        
        return false;
    }

    // Get overlapping platforms
    getOverlappingPlatforms(entity, platforms) {
        const overlapping = [];
        
        for (const platform of platforms) {
            if (this.checkAABB(entity, platform)) {
                overlapping.push(platform);
            }
        }
        
        return overlapping;
    }

    // Sweep collision (for continuous collision detection)
    sweepAABB(entity, platforms, deltaTime) {
        const movement = {
            x: entity.velocityX * deltaTime * 60,
            y: entity.velocityY * deltaTime * 60
        };
        
        let minTime = 1;
        let collisionNormal = null;
        let collidedPlatform = null;
        
        for (const platform of platforms) {
            const time = this.sweepTest(entity, platform, movement);
            if (time.time < minTime) {
                minTime = time.time;
                collisionNormal = time.normal;
                collidedPlatform = platform;
            }
        }
        
        return {
            time: minTime,
            normal: collisionNormal,
            platform: collidedPlatform
        };
    }

    // Sweep test helper
    sweepTest(entity, platform, movement) {
        const expandedPlatform = {
            x: platform.x - entity.width / 2,
            y: platform.y - entity.height / 2,
            width: platform.width + entity.width,
            height: platform.height + entity.height
        };
        
        const entityCenter = {
            x: entity.x + entity.width / 2,
            y: entity.y + entity.height / 2
        };
        
        let tNear = {
            x: (expandedPlatform.x - entityCenter.x) / movement.x,
            y: (expandedPlatform.y - entityCenter.y) / movement.y
        };
        
        let tFar = {
            x: (expandedPlatform.x + expandedPlatform.width - entityCenter.x) / movement.x,
            y: (expandedPlatform.y + expandedPlatform.height - entityCenter.y) / movement.y
        };
        
        if (tNear.x > tFar.x) [tNear.x, tFar.x] = [tFar.x, tNear.x];
        if (tNear.y > tFar.y) [tNear.y, tFar.y] = [tFar.y, tNear.y];
        
        if (tNear.x > tFar.y || tNear.y > tFar.x) {
            return { time: 1, normal: null };
        }
        
        const tHitNear = Math.max(tNear.x, tNear.y);
        const tHitFar = Math.min(tFar.x, tFar.y);
        
        if (tHitFar < 0 || tHitNear > 1) {
            return { time: 1, normal: null };
        }
        
        const normal = tNear.x > tNear.y ? 
            { x: movement.x > 0 ? -1 : 1, y: 0 } :
            { x: 0, y: movement.y > 0 ? -1 : 1 };
        
        return { time: tHitNear, normal };
    }

    // Check line of sight
    hasLineOfSight(x1, y1, x2, y2, obstacles) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        const stepX = dx / steps;
        const stepY = dy / steps;
        
        for (let i = 0; i <= steps; i++) {
            const checkX = x1 + stepX * i;
            const checkY = y1 + stepY * i;
            
            for (const obstacle of obstacles) {
                if (this.pointInRect(checkX, checkY, obstacle)) {
                    return false;
                }
            }
        }
        
        return true;
    }

    // Get closest point on line segment
    closestPointOnLine(point, lineStart, lineEnd) {
        const dx = lineEnd.x - lineStart.x;
        const dy = lineEnd.y - lineStart.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        if (length === 0) return lineStart;
        
        const t = Utils.clamp(
            ((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) / (length * length),
            0, 1
        );
        
        return {
            x: lineStart.x + t * dx,
            y: lineStart.y + t * dy
        };
    }

    // Ray cast
    rayCast(origin, direction, maxDistance, obstacles) {
        let closestHit = null;
        let closestDistance = maxDistance;
        
        for (const obstacle of obstacles) {
            const hit = this.rayVsRect(origin, direction, obstacle, maxDistance);
            if (hit && hit.distance < closestDistance) {
                closestHit = hit;
                closestDistance = hit.distance;
            }
        }
        
        return closestHit;
    }

    // Ray vs rectangle intersection
    rayVsRect(origin, direction, rect, maxDistance) {
        const tMin = {
            x: (rect.x - origin.x) / direction.x,
            y: (rect.y - origin.y) / direction.y
        };
        
        const tMax = {
            x: (rect.x + rect.width - origin.x) / direction.x,
            y: (rect.y + rect.height - origin.y) / direction.y
        };
        
        if (tMin.x > tMax.x) [tMin.x, tMax.x] = [tMax.x, tMin.x];
        if (tMin.y > tMax.y) [tMin.y, tMax.y] = [tMax.y, tMin.y];
        
        const tNear = Math.max(tMin.x, tMin.y);
        const tFar = Math.min(tMax.x, tMax.y);
        
        if (tFar < 0 || tNear > tFar || tNear > maxDistance) {
            return null;
        }
        
        const hitPoint = {
            x: origin.x + direction.x * tNear,
            y: origin.y + direction.y * tNear
        };
        
        return {
            distance: tNear,
            point: hitPoint,
            obstacle: rect
        };
    }

    // Spatial hash for broad phase
    insertIntoGrid(entity) {
        const cellX = Math.floor(entity.x / this.cellSize);
        const cellY = Math.floor(entity.y / this.cellSize);
        const key = `${cellX},${cellY}`;
        
        if (!this.broadphaseGrid.has(key)) {
            this.broadphaseGrid.set(key, []);
        }
        
        this.broadphaseGrid.get(key).push(entity);
    }

    // Get nearby entities
    getNearbyEntities(entity) {
        const nearby = [];
        const cellX = Math.floor(entity.x / this.cellSize);
        const cellY = Math.floor(entity.y / this.cellSize);
        
        for (let x = -1; x <= 1; x++) {
            for (let y = -1; y <= 1; y++) {
                const key = `${cellX + x},${cellY + y}`;
                const entities = this.broadphaseGrid.get(key);
                if (entities) {
                    nearby.push(...entities);
                }
            }
        }
        
        return nearby;
    }

    // Clear spatial hash
    clearGrid() {
        this.broadphaseGrid.clear();
    }

    // Check if entity is within bounds
    isInBounds(entity, bounds) {
        return entity.x >= bounds.x &&
               entity.x + entity.width <= bounds.x + bounds.width &&
               entity.y >= bounds.y &&
               entity.y + entity.height <= bounds.y + bounds.height;
    }

    // Keep entity in bounds
    constrainToBounds(entity, bounds) {
        entity.x = Utils.clamp(entity.x, bounds.x, bounds.x + bounds.width - entity.width);
        entity.y = Utils.clamp(entity.y, bounds.y, bounds.y + bounds.height - entity.height);
    }
}

export default Collision;
