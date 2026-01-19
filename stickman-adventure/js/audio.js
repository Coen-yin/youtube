// Audio Module - Web Audio API Implementation

export class Audio {
    constructor() {
        this.context = null;
        this.sounds = {};
        this.musicVolume = 0.3;
        this.sfxVolume = 0.5;
        this.enabled = true;
        this.init();
    }

    init() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.warn('Web Audio API not supported');
            this.enabled = false;
        }
    }

    // Generate sound wave
    createOscillator(frequency, type = 'sine') {
        if (!this.enabled || !this.context) return null;
        const oscillator = this.context.createOscillator();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        return oscillator;
    }

    // Create gain node
    createGain(value = 1) {
        if (!this.enabled || !this.context) return null;
        const gain = this.context.createGain();
        gain.gain.value = value;
        return gain;
    }

    // Play sound effect
    playSFX(type) {
        if (!this.enabled || !this.context) return;

        const currentTime = this.context.currentTime;
        
        switch(type) {
            case 'jump':
                this.playJumpSound(currentTime);
                break;
            case 'doubleJump':
                this.playDoubleJumpSound(currentTime);
                break;
            case 'attack':
                this.playAttackSound(currentTime);
                break;
            case 'hit':
                this.playHitSound(currentTime);
                break;
            case 'damage':
                this.playDamageSound(currentTime);
                break;
            case 'coin':
                this.playCoinSound(currentTime);
                break;
            case 'powerup':
                this.playPowerupSound(currentTime);
                break;
            case 'death':
                this.playDeathSound(currentTime);
                break;
            case 'victory':
                this.playVictorySound(currentTime);
                break;
            case 'buttonClick':
                this.playButtonClickSound(currentTime);
                break;
            case 'levelUp':
                this.playLevelUpSound(currentTime);
                break;
            case 'unlock':
                this.playUnlockSound(currentTime);
                break;
            case 'checkpoint':
                this.playCheckpointSound(currentTime);
                break;
            case 'enemyDeath':
                this.playEnemyDeathSound(currentTime);
                break;
            case 'bossHit':
                this.playBossHitSound(currentTime);
                break;
        }
    }

    playJumpSound(time) {
        const osc = this.createOscillator(400, 'sine');
        const gain = this.createGain(this.sfxVolume * 0.3);
        
        osc.connect(gain);
        gain.connect(this.context.destination);
        
        osc.frequency.exponentialRampToValueAtTime(200, time + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
        
        osc.start(time);
        osc.stop(time + 0.1);
    }

    playDoubleJumpSound(time) {
        const osc = this.createOscillator(500, 'sine');
        const gain = this.createGain(this.sfxVolume * 0.3);
        
        osc.connect(gain);
        gain.connect(this.context.destination);
        
        osc.frequency.exponentialRampToValueAtTime(300, time + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
        
        osc.start(time);
        osc.stop(time + 0.15);
    }

    playAttackSound(time) {
        const osc = this.createOscillator(150, 'sawtooth');
        const gain = this.createGain(this.sfxVolume * 0.2);
        
        osc.connect(gain);
        gain.connect(this.context.destination);
        
        osc.frequency.exponentialRampToValueAtTime(80, time + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.08);
        
        osc.start(time);
        osc.stop(time + 0.08);
    }

    playHitSound(time) {
        const osc = this.createOscillator(100, 'square');
        const gain = this.createGain(this.sfxVolume * 0.25);
        
        osc.connect(gain);
        gain.connect(this.context.destination);
        
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
        
        osc.start(time);
        osc.stop(time + 0.1);
    }

    playDamageSound(time) {
        const osc = this.createOscillator(200, 'sawtooth');
        const gain = this.createGain(this.sfxVolume * 0.3);
        
        osc.connect(gain);
        gain.connect(this.context.destination);
        
        osc.frequency.exponentialRampToValueAtTime(50, time + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
        
        osc.start(time);
        osc.stop(time + 0.2);
    }

    playCoinSound(time) {
        const osc1 = this.createOscillator(800, 'sine');
        const osc2 = this.createOscillator(1200, 'sine');
        const gain = this.createGain(this.sfxVolume * 0.2);
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.context.destination);
        
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
        
        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + 0.1);
        osc2.stop(time + 0.1);
    }

    playPowerupSound(time) {
        const gain = this.createGain(this.sfxVolume * 0.2);
        gain.connect(this.context.destination);
        
        const frequencies = [400, 500, 600, 800, 1000];
        frequencies.forEach((freq, i) => {
            const osc = this.createOscillator(freq, 'sine');
            osc.connect(gain);
            osc.start(time + i * 0.05);
            osc.stop(time + i * 0.05 + 0.1);
        });
    }

    playDeathSound(time) {
        const osc = this.createOscillator(300, 'sawtooth');
        const gain = this.createGain(this.sfxVolume * 0.3);
        
        osc.connect(gain);
        gain.connect(this.context.destination);
        
        osc.frequency.exponentialRampToValueAtTime(50, time + 0.5);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
        
        osc.start(time);
        osc.stop(time + 0.5);
    }

    playVictorySound(time) {
        const gain = this.createGain(this.sfxVolume * 0.25);
        gain.connect(this.context.destination);
        
        const melody = [
            { freq: 523, time: 0 },
            { freq: 659, time: 0.15 },
            { freq: 784, time: 0.3 },
            { freq: 1047, time: 0.45 }
        ];
        
        melody.forEach(note => {
            const osc = this.createOscillator(note.freq, 'sine');
            osc.connect(gain);
            osc.start(time + note.time);
            osc.stop(time + note.time + 0.2);
        });
    }

    playButtonClickSound(time) {
        const osc = this.createOscillator(600, 'sine');
        const gain = this.createGain(this.sfxVolume * 0.15);
        
        osc.connect(gain);
        gain.connect(this.context.destination);
        
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
        
        osc.start(time);
        osc.stop(time + 0.05);
    }

    playLevelUpSound(time) {
        const gain = this.createGain(this.sfxVolume * 0.3);
        gain.connect(this.context.destination);
        
        const notes = [
            { freq: 523, time: 0 },
            { freq: 659, time: 0.1 },
            { freq: 784, time: 0.2 },
            { freq: 1047, time: 0.3 },
            { freq: 1318, time: 0.4 }
        ];
        
        notes.forEach(note => {
            const osc = this.createOscillator(note.freq, 'sine');
            osc.connect(gain);
            osc.start(time + note.time);
            osc.stop(time + note.time + 0.15);
        });
    }

    playUnlockSound(time) {
        const gain = this.createGain(this.sfxVolume * 0.25);
        gain.connect(this.context.destination);
        
        for (let i = 0; i < 5; i++) {
            const osc = this.createOscillator(800 + i * 200, 'sine');
            osc.connect(gain);
            osc.start(time + i * 0.05);
            osc.stop(time + i * 0.05 + 0.1);
        }
    }

    playCheckpointSound(time) {
        const osc1 = this.createOscillator(600, 'sine');
        const osc2 = this.createOscillator(900, 'sine');
        const gain = this.createGain(this.sfxVolume * 0.25);
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.context.destination);
        
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
        
        osc1.start(time);
        osc2.start(time + 0.1);
        osc1.stop(time + 0.3);
        osc2.stop(time + 0.3);
    }

    playEnemyDeathSound(time) {
        const osc = this.createOscillator(250, 'square');
        const gain = this.createGain(this.sfxVolume * 0.25);
        
        osc.connect(gain);
        gain.connect(this.context.destination);
        
        osc.frequency.exponentialRampToValueAtTime(50, time + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
        
        osc.start(time);
        osc.stop(time + 0.3);
    }

    playBossHitSound(time) {
        const osc = this.createOscillator(80, 'square');
        const gain = this.createGain(this.sfxVolume * 0.35);
        
        osc.connect(gain);
        gain.connect(this.context.destination);
        
        osc.frequency.exponentialRampToValueAtTime(40, time + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
        
        osc.start(time);
        osc.stop(time + 0.15);
    }

    // Set volumes
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }

    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
    }

    // Enable/disable audio
    setEnabled(enabled) {
        this.enabled = enabled;
    }

    // Resume audio context (needed for some browsers)
    resume() {
        if (this.context && this.context.state === 'suspended') {
            this.context.resume();
        }
    }
}

export default Audio;
