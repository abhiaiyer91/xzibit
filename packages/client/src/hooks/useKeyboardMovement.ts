import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useCarConfigStore } from '../stores/carConfigStore';
import { useEngineSound } from './useEngineSound';

const MOVE_SPEED = 0.05;
const BOUNDARY = 10;

interface KeyState {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
}

export function useKeyboardMovement() {
  const keys = useRef<KeyState>({ w: false, a: false, s: false, d: false });
  const { carPosition, setCarPosition } = useCarConfigStore();
  const { startEngine, stopEngine } = useEngineSound();
  const wasMovingRef = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key in keys.current) {
        keys.current[key as keyof KeyState] = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key in keys.current) {
        keys.current[key as keyof KeyState] = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame(() => {
    let dx = 0;
    let dz = 0;

    if (keys.current.w) dz -= MOVE_SPEED;
    if (keys.current.s) dz += MOVE_SPEED;
    if (keys.current.a) dx -= MOVE_SPEED;
    if (keys.current.d) dx += MOVE_SPEED;

    const isMoving = dx !== 0 || dz !== 0;

    // Handle engine sound
    if (isMoving && !wasMovingRef.current) {
      startEngine();
    } else if (!isMoving && wasMovingRef.current) {
      stopEngine();
    }
    wasMovingRef.current = isMoving;

    if (isMoving) {
      const newX = Math.max(-BOUNDARY, Math.min(BOUNDARY, carPosition.x + dx));
      const newZ = Math.max(-BOUNDARY, Math.min(BOUNDARY, carPosition.z + dz));
      setCarPosition({ x: newX, z: newZ });
    }
  });

  return carPosition;
}
