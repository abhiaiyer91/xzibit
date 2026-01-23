import { useRef, useCallback, useEffect } from 'react';

export function useEngineSound() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);
  const isPlayingRef = useRef(false);

  const initAudio = useCallback(() => {
    if (audioContextRef.current) return;

    const audioContext = new AudioContext();
    audioContextRef.current = audioContext;

    // Create gain node for volume control
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0;
    gainNode.connect(audioContext.destination);
    gainNodeRef.current = gainNode;

    // Create oscillator for engine base tone
    const oscillator = audioContext.createOscillator();
    oscillator.type = 'sawtooth';
    oscillator.frequency.value = 80;
    oscillator.connect(gainNode);
    oscillator.start();
    oscillatorRef.current = oscillator;

    // Create noise for engine rumble texture
    const noiseGain = audioContext.createGain();
    noiseGain.gain.value = 0;
    noiseGain.connect(audioContext.destination);
    noiseGainRef.current = noiseGain;

    // Create white noise buffer
    const bufferSize = audioContext.sampleRate * 2;
    const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    // Create noise source (we'll recreate this each time)
    const createNoiseSource = () => {
      const noiseSource = audioContext.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      // Add low-pass filter for more engine-like sound
      const filter = audioContext.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 200;

      noiseSource.connect(filter);
      filter.connect(noiseGain);
      noiseSource.start();
      return noiseSource;
    };

    noiseNodeRef.current = createNoiseSource();
  }, []);

  const startEngine = useCallback(() => {
    if (isPlayingRef.current) return;

    initAudio();

    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }

    isPlayingRef.current = true;

    // Fade in
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(0.15, audioContextRef.current.currentTime, 0.1);
    }
    if (noiseGainRef.current && audioContextRef.current) {
      noiseGainRef.current.gain.setTargetAtTime(0.08, audioContextRef.current.currentTime, 0.1);
    }
  }, [initAudio]);

  const stopEngine = useCallback(() => {
    if (!isPlayingRef.current) return;

    isPlayingRef.current = false;

    // Fade out
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(0, audioContextRef.current.currentTime, 0.2);
    }
    if (noiseGainRef.current && audioContextRef.current) {
      noiseGainRef.current.gain.setTargetAtTime(0, audioContextRef.current.currentTime, 0.2);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      oscillatorRef.current?.stop();
      noiseNodeRef.current?.stop();
      audioContextRef.current?.close();
    };
  }, []);

  return { startEngine, stopEngine };
}
