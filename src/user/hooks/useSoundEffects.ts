import { useCallback, useRef } from 'react';

// Pre-create audio context for better performance
const createAudioContext = () => {
  if (typeof window !== 'undefined') {
    return new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return null;
};

export function useSoundEffects() {
  const audioContextRef = useRef<AudioContext | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = createAudioContext();
    }
    return audioContextRef.current;
  }, []);

  const playCorrectSound = useCallback(() => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    // Resume audio context if suspended (browser policy)
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    // Create a pleasant "ding" sound
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Pleasant high-pitched ding
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime); // A5
    oscillator.frequency.setValueAtTime(1320, audioContext.currentTime + 0.1); // E6
    
    oscillator.type = 'sine';
    
    // Quick fade in and out
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.05);
    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  }, [getAudioContext]);

  const playErrorSound = useCallback(() => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    // Resume audio context if suspended (browser policy)
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    // Create a "buzzer" error sound
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Lower pitched buzzer
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.1);
    
    oscillator.type = 'sawtooth'; // Harsher sound for error
    
    // Quick buzz
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 0.02);
    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.25);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.25);
  }, [getAudioContext]);

  const playSuccessSound = useCallback(() => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    // Victory fanfare - multiple notes
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    
    notes.forEach((freq, i) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + i * 0.15);
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0, audioContext.currentTime + i * 0.15);
      gainNode.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + i * 0.15 + 0.05);
      gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + i * 0.15 + 0.3);

      oscillator.start(audioContext.currentTime + i * 0.15);
      oscillator.stop(audioContext.currentTime + i * 0.15 + 0.3);
    });
  }, [getAudioContext]);

  return {
    playCorrectSound,
    playErrorSound,
    playSuccessSound,
  };
}
