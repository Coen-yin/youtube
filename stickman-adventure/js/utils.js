// Utils Module - Helper Functions

export const Utils = {
    // Random number between min and max
    random(min, max) {
        return Math.random() * (max - min) + min;
    },

    // Random integer between min and max
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // Random element from array
    randomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    // Clamp value between min and max
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    // Linear interpolation
    lerp(start, end, t) {
        return start + (end - start) * t;
    },

    // Distance between two points
    distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },

    // Angle between two points
    angleBetween(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    },

    // Check if rectangles collide
    rectCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    },

    // Check if point is in rectangle
    pointInRect(x, y, rect) {
        return x >= rect.x && 
               x <= rect.x + rect.width && 
               y >= rect.y && 
               y <= rect.y + rect.height;
    },

    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Format time (seconds to MM:SS)
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    // Format number with commas
    formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },

    // Ease in-out function
    easeInOut(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    },

    // Ease out function
    easeOut(t) {
        return t * (2 - t);
    },

    // Ease in function
    easeIn(t) {
        return t * t;
    },

    // Map value from one range to another
    mapRange(value, inMin, inMax, outMin, outMax) {
        return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
    },

    // Deep clone object
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    // Shuffle array
    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    },

    // Get random color
    randomColor() {
        const colors = ['#00d4ff', '#ff00ff', '#00ff88', '#ffaa00', '#ff4444'];
        return this.randomElement(colors);
    },

    // Check if mobile device
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },

    // Check if touch device
    isTouch() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    },

    // Get viewport size
    getViewport() {
        return {
            width: window.innerWidth,
            height: window.innerHeight
        };
    },

    // Vibrate device (if supported)
    vibrate(duration = 50) {
        if ('vibrate' in navigator) {
            navigator.vibrate(duration);
        }
    },

    // Generate unique ID
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },

    // Calculate percentage
    percentage(value, max) {
        return (value / max) * 100;
    },

    // Check if value is in range
    inRange(value, min, max) {
        return value >= min && value <= max;
    },

    // Wrap value around min and max
    wrap(value, min, max) {
        const range = max - min;
        return ((value - min) % range + range) % range + min;
    },

    // Vector operations
    vector: {
        add(v1, v2) {
            return { x: v1.x + v2.x, y: v1.y + v2.y };
        },
        subtract(v1, v2) {
            return { x: v1.x - v2.x, y: v1.y - v2.y };
        },
        multiply(v, scalar) {
            return { x: v.x * scalar, y: v.y * scalar };
        },
        magnitude(v) {
            return Math.sqrt(v.x * v.x + v.y * v.y);
        },
        normalize(v) {
            const mag = this.magnitude(v);
            if (mag === 0) return { x: 0, y: 0 };
            return { x: v.x / mag, y: v.y / mag };
        },
        dot(v1, v2) {
            return v1.x * v2.x + v1.y * v2.y;
        }
    }
};

export default Utils;
