
// services/soundService.ts

let audioCtx: AudioContext | null = null;

const getCtx = () => {
    if (!audioCtx && typeof window !== 'undefined') {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
            audioCtx = new AudioContext();
        }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
};

export const playSound = (type: 'click' | 'pop' | 'success' | 'error' | 'notification' | 'hover') => {
    const ctx = getCtx();
    if (!ctx) return;

    const t = ctx.currentTime;
    
    // Helper to play a single note
    const playNote = (freq: number, startTime: number, duration: number, vol: number = 0.05, type: OscillatorType = 'sine') => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(vol, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
    };

    switch (type) {
        case 'click':
            // Short, crisp high-pitch tick for buttons
            playNote(800, t, 0.03, 0.03);
            break;
            
        case 'hover':
            // Very subtle, low volume blip
            playNote(400, t, 0.02, 0.01);
            break;

        case 'pop':
            // Bubble pop sound for chat/interactions
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, t);
            osc.frequency.exponentialRampToValueAtTime(100, t + 0.1);
            gain.gain.setValueAtTime(0.05, t);
            gain.gain.linearRampToValueAtTime(0.001, t + 0.1);
            osc.start(t);
            osc.stop(t + 0.1);
            break;

        case 'success':
            // Pleasant major triad arpeggio
            playNote(523.25, t, 0.2);       // C5
            playNote(659.25, t + 0.08, 0.2); // E5
            playNote(783.99, t + 0.16, 0.4); // G5
            break;

        case 'notification':
            // Two-tone bell
            playNote(880, t, 0.1);          // A5
            playNote(587.33, t + 0.1, 0.3); // D5
            break;
            
        case 'error':
             // Soft low buzz
             playNote(150, t, 0.2, 0.05, 'triangle');
             break;
    }
};
