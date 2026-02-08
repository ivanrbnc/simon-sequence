"use client";

import { useEffect, useRef } from 'react';

type NoteType = 'pink' | 'red' | 'blue' | 'yellow' | 'error' | 'success';

const FREQUENCIES = {
    pink: 329.63, // E4
    red: 415.30,  // G#4
    blue: 493.88, // B4
    yellow: 659.25, // E5
    error: 150,   // Low buzz
    success: 880, // A5
};

export const useSound = () => {
    const audioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        // Initialize AudioContext on user interaction
        const initAudio = () => {
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            } else if (audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume();
            }
        };

        window.addEventListener('click', initAudio);
        window.addEventListener('keydown', initAudio);
        window.addEventListener('touchstart', initAudio);

        return () => {
            window.removeEventListener('click', initAudio);
            window.removeEventListener('keydown', initAudio);
            window.removeEventListener('touchstart', initAudio);
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, []);

    const playSound = (type: NoteType, duration: number = 0.3) => {
        if (!audioContextRef.current) return;

        const ctx = audioContextRef.current;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.type = type === 'error' ? 'sawtooth' : 'sine';
        oscillator.frequency.value = FREQUENCIES[type];

        // Envelope for smoother sound
        const now = ctx.currentTime;
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.3, now + 0.05); // Attack
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration); // Decay

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.start(now);
        oscillator.stop(now + duration + 0.1);
    };

    return { playSound };
};
