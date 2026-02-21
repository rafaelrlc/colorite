import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { CountdownTimer } from './CountdownTimer';

interface ColorDisplayProps {
  color: string;
  duration: number;
  onComplete: () => void;
  currentRound: number;
}

export function ColorDisplay({ color, duration, onComplete, currentRound }: ColorDisplayProps) {
  return (
    <View style={[styles.container, { backgroundColor: color }]}>
      <View style={styles.topBar}>
        <Text style={styles.roundText}>{currentRound}/5</Text>
      </View>
      <CountdownTimer duration={duration} onComplete={onComplete} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 56,
    left: 20,
    zIndex: 10,
  },
  roundText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});
