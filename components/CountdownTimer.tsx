import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useSound } from '@/hooks/useSound';
import * as Haptics from 'expo-haptics';

interface CountdownTimerProps {
  duration: number;
  onComplete: () => void;
}

export function CountdownTimer({ duration, onComplete }: CountdownTimerProps) {
  const [seconds, setSeconds] = useState(Math.floor(duration));
  const [milliseconds, setMilliseconds] = useState(0);
  const { playTick, playComplete } = useSound();
  const slideAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const lastSecond = useRef(seconds);

  useEffect(() => {
    setSeconds(Math.floor(duration));
    setMilliseconds(0);
    lastSecond.current = Math.floor(duration);
  }, [duration]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMilliseconds(prev => {
        const newMs = prev - 1;
        if (newMs < 0) return 59;
        return newMs;
      });
    }, 16);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(prev => {
        const newSeconds = prev - 1;
        
        if (newSeconds !== lastSecond.current) {
          lastSecond.current = newSeconds;
          
          if (newSeconds >= 0) {
            playTick();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            
            Animated.sequence([
              Animated.parallel([
                Animated.timing(slideAnim, {
                  toValue: -20,
                  duration: 80,
                  useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                  toValue: 0.3,
                  duration: 80,
                  useNativeDriver: true,
                }),
              ]),
              Animated.parallel([
                Animated.timing(slideAnim, {
                  toValue: 0,
                  duration: 80,
                  useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                  toValue: 1,
                  duration: 80,
                  useNativeDriver: true,
                }),
              ]),
            ]).start();
          }
        }
        
        if (newSeconds < 0) {
          clearInterval(timer);
          playComplete();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          onComplete();
          return 0;
        }
        
        return newSeconds;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onComplete]);

  const msStr = milliseconds.toString().padStart(2, '0');

  return (
    <View style={styles.container}>
      <Animated.View 
        style={[
          styles.timerContainer,
          {
            transform: [{ translateY: slideAnim }],
            opacity: opacityAnim,
          }
        ]}
      >
        <Text style={styles.timerText}>
          <Text style={styles.numberText}>{seconds}</Text>
          <Text style={styles.numberText}>{msStr}</Text>
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    right: 16,
    zIndex: 10,
  },
  timerContainer: {},
  timerText: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  numberText: {
    color: '#ffffff',
    fontSize: 48,
    fontWeight: '200',
    fontVariant: ['tabular-nums'],
  },
});
