import { useState, useEffect, useCallback, useRef } from 'react';
import { Audio } from 'expo-av';

export function useSound() {
  const [isReady, setIsReady] = useState(false);
  const soundsRef = useRef<{ tick: Audio.Sound | null; complete: Audio.Sound | null }>({
    tick: null,
    complete: null,
  });

  useEffect(() => {
    initAudio();
    return () => {
      unloadSounds();
    };
  }, []);

  async function initAudio() {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });
      setIsReady(true);
    } catch (error) {
      setIsReady(true);
    }
  }

  async function unloadSounds() {
    try {
      if (soundsRef.current.tick) {
        await soundsRef.current.tick.unloadAsync();
      }
      if (soundsRef.current.complete) {
        await soundsRef.current.complete.unloadAsync();
      }
    } catch (error) {
      // Ignore cleanup errors
    }
  }

  const playTick = useCallback(async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('@/assets/sounds/tick.wav')
      );
      soundsRef.current.tick = sound;
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      // Silent fail - sound file may not exist
    }
  }, []);

  const playComplete = useCallback(async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('@/assets/sounds/complete.wav')
      );
      soundsRef.current.complete = sound;
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      // Silent fail - sound file may not exist
    }
  }, []);

  return {
    isReady,
    playTick,
    playComplete,
  };
}
