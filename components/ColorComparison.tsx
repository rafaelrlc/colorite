import React from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { getScoreColor, getScoreMessage } from '@/utils/colorUtils';

const { width, height } = Dimensions.get('window');

interface ColorComparisonProps {
  targetColor: string;
  userColor: string;
  score: number;
  onNext?: () => void;
}

export function ColorComparison({ targetColor, userColor, score, onNext }: ColorComparisonProps) {
  const scoreColor = getScoreColor(score);
  const scoreMessage = getScoreMessage(score);

  return (
    <View style={styles.container}>
      <View style={[styles.colorSection, { backgroundColor: targetColor }]}>
        <Text style={styles.hexCode}>{targetColor.toUpperCase()}</Text>
      </View>

      <View style={[styles.colorSection, { backgroundColor: userColor }]}>
        <View style={styles.scoreContainer}>
          <Text style={[styles.scoreValue, { color: scoreColor }]}>{score.toFixed(1)}%</Text>
          <Text style={[styles.scoreMessage, { color: scoreColor }]}>{scoreMessage}</Text>
        </View>
        
        <Text style={styles.hexCode}>{userColor.toUpperCase()}</Text>

        {onNext && (
          <TouchableOpacity style={styles.nextButton} onPress={onNext} activeOpacity={0.7}>
            <Text style={styles.nextIcon}>→</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  colorSection: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 30,
  },
  hexCode: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 1,
  },
  scoreContainer: {
    position: 'absolute',
    top: 80,
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 56,
    fontWeight: 'bold',
  },
  scoreMessage: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  nextButton: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(180, 180, 180, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextIcon: {
    fontSize: 28,
    color: '#000',
    fontWeight: '300',
  },
});
