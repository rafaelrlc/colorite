import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ColorDisplay } from '@/components/ColorDisplay';
import { RGBColorPicker } from '@/components/RGBColorPicker';
import { ColorComparison } from '@/components/ColorComparison';
import { useDailyGame } from '@/hooks/useDailyGame';
import { getUserName } from '@/utils/storage';
import { calculateSimilarity } from '@/utils/colorUtils';
import { GameScreen } from '@/types';
import { StatusBar } from 'expo-status-bar';

const MEMORIZE_DURATION = 5;
const TOTAL_ROUNDS = 5;

export default function GameScreenComponent() {
  const router = useRouter();
  const { isLoading, todayColors, currentRound, isCompleted, submitResult, refreshGame, gameState } = useDailyGame();
  
  const [screen, setScreen] = useState<GameScreen>('loading');
  const [targetColor, setTargetColor] = useState('');
  const [userColor, setUserColor] = useState('');
  const [score, setScore] = useState(0);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const userName = await getUserName();
    if (!userName) {
      router.replace('/welcome');
    }
  };

  useEffect(() => {
    if (!isLoading) {
      if (isCompleted) {
        setScreen('completed');
      } else {
        startRound();
      }
    }
  }, [isLoading, isCompleted]);

  const startRound = () => {
    if (todayColors.length > 0 && currentRound < TOTAL_ROUNDS) {
      setTargetColor(todayColors[currentRound]);
      setScreen('memorize');
    }
  };

  const handleMemorizeComplete = () => {
    setScreen('create');
  };

  const handleColorConfirm = (color: string) => {
    setUserColor(color);
    const calculatedScore = calculateSimilarity(targetColor, color);
    setScore(calculatedScore);
    submitResult(color, calculatedScore);
    setScreen('result');
  };

  const handleNextRound = () => {
    if (currentRound >= TOTAL_ROUNDS) {
      setScreen('completed');
    } else {
      startRound();
    }
  };

  const handleViewHistory = () => {
    router.push('/history');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (screen === 'completed') {
    const todayScores = gameState?.todayScores || [];
    const avgScore = todayScores.length > 0
      ? (todayScores.reduce((a, b) => a + b, 0) / todayScores.length).toFixed(1)
      : '0';
    
    return (
      <View style={styles.completedContainer}>
        <StatusBar style="light" />
        <View style={styles.completedContent}>
          <Text style={styles.completedEmoji}>🎉</Text>
          <Text style={styles.completedTitle}>Parabéns!</Text>
          <Text style={styles.completedSubtitle}>
            Você completou as 5 rodadas de hoje!
          </Text>
          
          <View style={styles.scoreCard}>
            <Text style={styles.scoreCardLabel}>Média de hoje</Text>
            <Text style={[styles.scoreCardValue, { color: getAvgColor(parseFloat(avgScore)) }]}>
              {avgScore}%
            </Text>
          </View>

          <Text style={styles.returnMessage}>Volte amanhã para novas cores</Text>
        </View>

        <View style={styles.completedFooter}>
          <TouchableOpacity style={styles.historyButton} onPress={handleViewHistory}>
            <Text style={styles.historyButtonText}>Ver Jogos Anteriores</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (screen === 'memorize') {
    return (
      <>
        <StatusBar style="light" />
        <ColorDisplay 
          color={targetColor} 
          duration={MEMORIZE_DURATION} 
          onComplete={handleMemorizeComplete}
          currentRound={currentRound + 1}
        />
      </>
    );
  }

  if (screen === 'create') {
    return (
      <>
        <StatusBar style="light" />
        <RGBColorPicker onConfirm={handleColorConfirm} currentRound={currentRound + 1} />
      </>
    );
  }

  if (screen === 'result') {
    const isLastRound = currentRound >= TOTAL_ROUNDS;
    
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <ColorComparison
          targetColor={targetColor}
          userColor={userColor}
          score={score}
          onNext={isLastRound ? () => setScreen('completed') : handleNextRound}
        />
      </View>
    );
  }

  return (
    <View style={styles.loadingContainer}>
      <StatusBar style="light" />
      <ActivityIndicator size="large" color="#6366f1" />
    </View>
  );
}

function getAvgColor(score: number): string {
  if (score >= 90) return '#34c759';
  if (score >= 70) return '#30d158';
  if (score >= 50) return '#ffd60a';
  if (score >= 30) return '#ff9500';
  return '#ff3b30';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    alignItems: 'flex-end',
  },
  roundBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  roundBadgeText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '600',
  },
  completedContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  completedContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  completedEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  completedTitle: {
    color: '#ffffff',
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  completedSubtitle: {
    color: '#8e8e93',
    fontSize: 17,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  scoreCard: {
    backgroundColor: '#1c1c1e',
    paddingVertical: 24,
    paddingHorizontal: 48,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  scoreCardLabel: {
    color: '#8e8e93',
    fontSize: 14,
    marginBottom: 8,
  },
  scoreCardValue: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  returnMessage: {
    color: '#8e8e93',
    fontSize: 15,
    textAlign: 'center',
  },
  completedFooter: {
    padding: 20,
    paddingBottom: 34,
    backgroundColor: '#000000',
  },
  historyButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
  },
  historyButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
});
