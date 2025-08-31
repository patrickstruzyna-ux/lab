class AudioManager {
    constructor() {
        this.audioContext = null;
        this.listener = null;
        this.sounds = {};
        this.backgroundMusic = null;
        
        // Default volume settings (will be updated from SettingsManager)
        this.masterVolume = 0.8;
        this.musicVolume = 0.5;
        this.sfxVolume = 0.7;
        this.isMuted = false;
        
        this.isInitialized = false;
        this.soundUrls = {};
        
        // Initialize Web Audio API
        this.init();
    }
    
    init() {
        try {
            // Create AudioContext (handle browser compatibility)
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
            
            // Create 3D audio listener
            this.listener = this.audioContext.listener;
            
            // Setup sound URLs (using synthesized sounds as placeholders)
            this.setupSoundUrls();
            
            // Pre-generate some basic sounds
            this.generateBasicSounds();
            
            this.isInitialized = true;
            console.log('Audio Manager initialized');
        } catch (error) {
            console.warn('Audio initialization failed:', error);
            this.isInitialized = false;
        }
    }
    
    setupSoundUrls() {
        // In a real game, these would be paths to actual audio files
        // For now, we'll generate synthetic sounds
        this.soundUrls = {
            'pickup': 'synthetic',
            'doorOpen': 'synthetic',
            'doorLocked': 'synthetic',
            'footstep': 'synthetic',
            'jump': 'synthetic',
            'levelComplete': 'synthetic',
            'gameOver': 'synthetic',
            'ambient': 'synthetic',
            'click': 'synthetic'
        };
    }
    
    generateBasicSounds() {
        if (!this.isInitialized) return;
        
        // Generate pickup sound (short ascending tone)
        this.sounds['pickup'] = this.createSynthSound(800, 1200, 0.3, 'triangle');
        
        // Generate door open sound (mechanical creak)
        this.sounds['doorOpen'] = this.createSynthSound(200, 150, 0.8, 'sawtooth');
        
        // Generate door locked sound (error buzz)
        this.sounds['doorLocked'] = this.createSynthSound(150, 100, 0.5, 'square');
        
        // Generate footstep sound (brief noise burst)
        this.sounds['footstep'] = this.createNoiseSound(0.1, 'highpass', 1000);
        
        // Generate jump sound (quick swoosh)
        this.sounds['jump'] = this.createSynthSound(300, 600, 0.2, 'sine');
        
        // Generate level complete sound (victory chord)
        this.sounds['levelComplete'] = this.createVictorySound();
        
        // Generate game over sound (descending minor)
        this.sounds['gameOver'] = this.createGameOverSound();
        
        // Generate UI click sound
        this.sounds['click'] = this.createSynthSound(800, 1000, 0.1, 'sine');
        
        console.log('Basic sounds generated');
    }
    
    createSynthSound(startFreq, endFreq, duration, waveType = 'sine') {
        if (!this.audioContext) return null;
        
        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            const t = i / this.audioContext.sampleRate;
            const freq = startFreq + (endFreq - startFreq) * (t / duration);
            const envelope = Math.exp(-t * 3); // Exponential decay
            
            let sample = 0;
            switch (waveType) {
                case 'sine':
                    sample = Math.sin(2 * Math.PI * freq * t);
                    break;
                case 'triangle':
                    sample = 2 * Math.abs(2 * (freq * t - Math.floor(freq * t + 0.5))) - 1;
                    break;
                case 'sawtooth':
                    sample = 2 * (freq * t - Math.floor(freq * t + 0.5));
                    break;
                case 'square':
                    sample = Math.sign(Math.sin(2 * Math.PI * freq * t));
                    break;
            }
            
            data[i] = sample * envelope * 0.3; // Reduce volume
        }
        
        return buffer;
    }
    
    createNoiseSound(duration, filterType = 'lowpass', cutoffFreq = 1000) {
        if (!this.audioContext) return null;
        
        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        // Generate white noise
        for (let i = 0; i < bufferSize; i++) {
            const t = i / this.audioContext.sampleRate;
            const envelope = Math.exp(-t * 10); // Quick decay
            data[i] = (Math.random() * 2 - 1) * envelope * 0.2;
        }
        
        return buffer;
    }
    
    createVictorySound() {
        if (!this.audioContext) return null;
        
        const duration = 1.5;
        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        // Major chord progression: C-E-G-C
        const frequencies = [261.63, 329.63, 392.00, 523.25];
        const noteDuration = duration / frequencies.length;
        
        for (let i = 0; i < bufferSize; i++) {
            const t = i / this.audioContext.sampleRate;
            const noteIndex = Math.floor(t / noteDuration);
            const noteTime = t - (noteIndex * noteDuration);
            
            if (noteIndex < frequencies.length) {
                const freq = frequencies[noteIndex];
                const envelope = Math.exp(-noteTime * 2);
                data[i] = Math.sin(2 * Math.PI * freq * noteTime) * envelope * 0.3;
            } else {
                data[i] = 0;
            }
        }
        
        return buffer;
    }
    
    createGameOverSound() {
        if (!this.audioContext) return null;
        
        const duration = 2.0;
        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        // Descending minor progression
        const frequencies = [523.25, 493.88, 440.00, 392.00, 349.23];
        const noteDuration = duration / frequencies.length;
        
        for (let i = 0; i < bufferSize; i++) {
            const t = i / this.audioContext.sampleRate;
            const noteIndex = Math.floor(t / noteDuration);
            const noteTime = t - (noteIndex * noteDuration);
            
            if (noteIndex < frequencies.length) {
                const freq = frequencies[noteIndex];
                const envelope = Math.exp(-noteTime * 1.5);
                data[i] = Math.sin(2 * Math.PI * freq * noteTime) * envelope * 0.3;
            } else {
                data[i] = 0;
            }
        }
        
        return buffer;
    }
    
    playSound(soundName, position = null, volume = 1.0) {
        if (!this.isInitialized || !this.sounds[soundName] || this.isMuted) {
            if (!this.sounds[soundName]) {
                console.warn(`Sound not found: ${soundName}`);
            }
            return;
        }
        
        // Calculate final volume based on settings
        const finalVolume = volume * this.sfxVolume * this.masterVolume;
        
        try {
            // Resume AudioContext if suspended (browser autoplay policy)
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            
            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();
            
            source.buffer = this.sounds[soundName];
            
            // Set volume
            gainNode.gain.value = volume * this.sfxVolume * this.masterVolume;
            
            if (position) {
                // Create 3D positioned audio
                const panner = this.audioContext.createPanner();
                panner.panningModel = 'HRTF';
                panner.distanceModel = 'inverse';
                panner.refDistance = 1;
                panner.maxDistance = 10;
                panner.rolloffFactor = 1;
                
                panner.positionX.value = position.x;
                panner.positionY.value = position.y;
                panner.positionZ.value = position.z;
                
                source.connect(gainNode);
                gainNode.connect(panner);
                panner.connect(this.audioContext.destination);
            } else {
                // Regular stereo audio
                source.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
            }
            
            source.start(0);
            
            // Clean up after sound finishes
            source.onended = () => {
                source.disconnect();
                gainNode.disconnect();
                if (position) {
                    // Panner is already disconnected above
                }
            };
            
        } catch (error) {
            console.warn('Error playing sound:', error);
        }
    }
    
    updateListenerPosition(position, forward, up) {
        if (!this.isInitialized || !this.listener) return;
        
        try {
            // Update listener position
            if (this.listener.positionX) {
                this.listener.positionX.value = position.x;
                this.listener.positionY.value = position.y;
                this.listener.positionZ.value = position.z;
            } else {
                // Fallback for older browsers
                this.listener.setPosition(position.x, position.y, position.z);
            }
            
            // Update listener orientation
            if (this.listener.forwardX) {
                this.listener.forwardX.value = forward.x;
                this.listener.forwardY.value = forward.y;
                this.listener.forwardZ.value = forward.z;
                this.listener.upX.value = up.x;
                this.listener.upY.value = up.y;
                this.listener.upZ.value = up.z;
            } else {
                // Fallback for older browsers
                this.listener.setOrientation(forward.x, forward.y, forward.z, up.x, up.y, up.z);
            }
        } catch (error) {
            console.warn('Error updating listener position:', error);
        }
    }
    
    playBackgroundMusic(musicName = 'ambient') {
        if (!this.isInitialized) return;
        
        // Stop current background music if playing
        this.stopBackgroundMusic();
        
        try {
            // Create simple ambient background
            this.backgroundMusic = this.createAmbientLoop();
            
            if (this.backgroundMusic) {
                const source = this.audioContext.createBufferSource();
                const gainNode = this.audioContext.createGain();
                
                source.buffer = this.backgroundMusic;
                source.loop = true;
                gainNode.gain.value = this.musicVolume * this.masterVolume;
                
                source.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                source.start(0);
                
                // Store reference for stopping later
                this.currentMusicSource = source;
                this.currentMusicGain = gainNode;
                
                console.log('Background music started');
            }
        } catch (error) {
            console.warn('Error playing background music:', error);
        }
    }
    
    createAmbientLoop() {
        if (!this.audioContext) return null;
        
        const duration = 8.0; // 8-second loop
        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        // Create ambient pad sound
        for (let i = 0; i < bufferSize; i++) {
            const t = i / this.audioContext.sampleRate;
            
            // Layer multiple sine waves for ambient effect
            let sample = 0;
            sample += Math.sin(2 * Math.PI * 80 * t) * 0.1; // Low drone
            sample += Math.sin(2 * Math.PI * 120 * t) * 0.08; // Low harmony
            sample += Math.sin(2 * Math.PI * 160 * t) * 0.06; // Mid tone
            sample += (Math.random() * 2 - 1) * 0.02; // Subtle noise
            
            // Apply slow envelope for breathing effect
            const envelope = (Math.sin(t * 0.5) + 1) * 0.5 * 0.3 + 0.1;
            data[i] = sample * envelope;
        }
        
        return buffer;
    }
    
    stopBackgroundMusic() {
        if (this.currentMusicSource) {
            try {
                this.currentMusicSource.stop();
                this.currentMusicSource.disconnect();
                this.currentMusicGain.disconnect();
            } catch (error) {
                console.warn('Error stopping background music:', error);
            }
            
            this.currentMusicSource = null;
            this.currentMusicGain = null;
        }
    }
    
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
        
        // Update current music volume if playing
        if (this.currentMusicGain) {
            this.currentMusicGain.gain.value = this.musicVolume * this.masterVolume;
        }
    }
    
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        
        // Update current music volume if playing
        if (this.currentMusicGain) {
            this.currentMusicGain.gain.value = this.musicVolume * this.masterVolume;
        }
    }
    
    setSfxVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }
    
    // Play footstep sound with variation
    playFootstep(position) {
        const variation = Math.random() * 0.3 + 0.8; // 0.8 to 1.1 volume variation
        this.playSound('footstep', position, variation);
    }
    
    // Play UI sound
    playUISound(soundName) {
        this.playSound(soundName, null, 0.5);
    }
    
    // Enable/disable all audio
    setEnabled(enabled) {
        if (enabled && !this.isInitialized) {
            this.init();
        } else if (!enabled) {
            this.stopBackgroundMusic();
        }
    }
    
    // Get audio context state for debugging
    getState() {
        return {
            initialized: this.isInitialized,
            contextState: this.audioContext ? this.audioContext.state : 'none',
            masterVolume: this.masterVolume,
            musicVolume: this.musicVolume,
            sfxVolume: this.sfxVolume,
            isMuted: this.isMuted
        };
    }
    
    // Update audio settings from SettingsManager
    updateAudioSettings(settings) {
        this.masterVolume = settings.masterVolume || 0.8;
        this.musicVolume = settings.musicVolume || 0.7;
        this.sfxVolume = settings.sfxVolume || 0.8;
        this.isMuted = settings.muteAudio || false;
        
        // Update current music volume if playing
        if (this.currentMusicGain && !this.isMuted) {
            this.currentMusicGain.gain.value = this.musicVolume * this.masterVolume;
        } else if (this.currentMusicGain && this.isMuted) {
            this.currentMusicGain.gain.value = 0;
        }
        
        console.log('Audio settings updated:', {
            master: this.masterVolume,
            music: this.musicVolume,
            sfx: this.sfxVolume,
            muted: this.isMuted
        });
    }
}