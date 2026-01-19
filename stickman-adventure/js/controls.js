// Controls Module - Touch and Keyboard Input

export class Controls {
    constructor() {
        this.keys = {};
        this.touches = new Map();
        this.swipeStart = null;
        this.swipeThreshold = 50;
        this.callbacks = {
            jump: [],
            attack: [],
            special: [],
            swipe: []
        };
        
        this.init();
    }

    init() {
        // Keyboard events
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
        
        // Touch events for D-pad and buttons
        this.initTouchControls();
        
        // Swipe gestures
        this.initSwipeGestures();
        
        // Prevent default touch behaviors
        document.addEventListener('touchmove', (e) => {
            if (e.target.closest('#touch-controls') || e.target.closest('#game-canvas')) {
                e.preventDefault();
            }
        }, { passive: false });
    }

    initTouchControls() {
        // D-pad buttons
        const dpadButtons = document.querySelectorAll('.dpad-btn');
        dpadButtons.forEach(btn => {
            const key = btn.dataset.key;
            
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.keys[key] = true;
            });
            
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.keys[key] = false;
            });
            
            btn.addEventListener('touchcancel', (e) => {
                e.preventDefault();
                this.keys[key] = false;
            });
        });
        
        // Jump button
        const jumpBtn = document.getElementById('btn-jump');
        if (jumpBtn) {
            jumpBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.trigger('jump');
            });
        }
        
        // Attack button
        const attackBtn = document.getElementById('btn-attack');
        if (attackBtn) {
            attackBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.trigger('attack');
            });
        }
        
        // Special button
        const specialBtn = document.getElementById('btn-special');
        if (specialBtn) {
            specialBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.trigger('special');
            });
        }
    }

    initSwipeGestures() {
        const canvas = document.getElementById('game-canvas');
        if (!canvas) return;
        
        canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                this.swipeStart = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY,
                    time: Date.now()
                };
            }
        });
        
        canvas.addEventListener('touchend', (e) => {
            if (this.swipeStart && e.changedTouches.length === 1) {
                const touch = e.changedTouches[0];
                const dx = touch.clientX - this.swipeStart.x;
                const dy = touch.clientY - this.swipeStart.y;
                const time = Date.now() - this.swipeStart.time;
                
                // Only detect quick swipes
                if (time < 300) {
                    if (Math.abs(dx) > this.swipeThreshold || Math.abs(dy) > this.swipeThreshold) {
                        const direction = this.getSwipeDirection(dx, dy);
                        this.trigger('swipe', direction);
                    }
                }
                
                this.swipeStart = null;
            }
        });
    }

    getSwipeDirection(dx, dy) {
        if (Math.abs(dx) > Math.abs(dy)) {
            return dx > 0 ? 'right' : 'left';
        } else {
            return dy > 0 ? 'down' : 'up';
        }
    }

    onKeyDown(e) {
        const key = e.key.toLowerCase();
        
        // Prevent default for game keys
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'w', 'a', 's', 'd'].includes(key)) {
            e.preventDefault();
        }
        
        // Map keys
        switch(key) {
            case 'arrowleft':
            case 'a':
                this.keys.left = true;
                break;
            case 'arrowright':
            case 'd':
                this.keys.right = true;
                break;
            case 'arrowup':
            case 'w':
                this.keys.up = true;
                if (!this.keys.upPressed) {
                    this.keys.upPressed = true;
                    this.trigger('jump');
                }
                break;
            case 'arrowdown':
            case 's':
                this.keys.down = true;
                break;
            case ' ':
                if (!this.keys.spacePressed) {
                    this.keys.spacePressed = true;
                    this.trigger('jump');
                }
                break;
            case 'j':
            case 'z':
                if (!this.keys.attackPressed) {
                    this.keys.attackPressed = true;
                    this.trigger('attack');
                }
                break;
            case 'k':
            case 'x':
                if (!this.keys.specialPressed) {
                    this.keys.specialPressed = true;
                    this.trigger('special');
                }
                break;
            case 'escape':
            case 'p':
                this.trigger('pause');
                break;
        }
    }

    onKeyUp(e) {
        const key = e.key.toLowerCase();
        
        switch(key) {
            case 'arrowleft':
            case 'a':
                this.keys.left = false;
                break;
            case 'arrowright':
            case 'd':
                this.keys.right = false;
                break;
            case 'arrowup':
            case 'w':
                this.keys.up = false;
                this.keys.upPressed = false;
                break;
            case 'arrowdown':
            case 's':
                this.keys.down = false;
                break;
            case ' ':
                this.keys.spacePressed = false;
                break;
            case 'j':
            case 'z':
                this.keys.attackPressed = false;
                break;
            case 'k':
            case 'x':
                this.keys.specialPressed = false;
                break;
        }
    }

    // Register callback
    on(action, callback) {
        if (this.callbacks[action]) {
            this.callbacks[action].push(callback);
        }
    }

    // Trigger action
    trigger(action, data) {
        if (this.callbacks[action]) {
            this.callbacks[action].forEach(callback => callback(data));
        }
    }

    // Check if key/direction is pressed
    isPressed(direction) {
        return this.keys[direction] === true;
    }

    // Get horizontal input (-1, 0, 1)
    getHorizontalInput() {
        let input = 0;
        if (this.isPressed('left')) input -= 1;
        if (this.isPressed('right')) input += 1;
        return input;
    }

    // Get vertical input (-1, 0, 1)
    getVerticalInput() {
        let input = 0;
        if (this.isPressed('up')) input -= 1;
        if (this.isPressed('down')) input += 1;
        return input;
    }

    // Reset all inputs
    reset() {
        this.keys = {};
    }

    // Enable/disable controls
    setEnabled(enabled) {
        if (!enabled) {
            this.reset();
        }
    }

    // Show/hide touch controls
    showTouchControls(show) {
        const touchControls = document.getElementById('touch-controls');
        if (touchControls) {
            touchControls.style.display = show ? 'block' : 'none';
        }
    }

    // Check if using touch
    isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    // Vibrate on action (mobile)
    vibrate(duration = 50) {
        if ('vibrate' in navigator) {
            navigator.vibrate(duration);
        }
    }

    // Destroy and cleanup
    destroy() {
        // Remove event listeners
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        
        // Clear callbacks
        Object.keys(this.callbacks).forEach(key => {
            this.callbacks[key] = [];
        });
    }
}

export default Controls;
