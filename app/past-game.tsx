import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ColorDisplay } from '@/components/ColorDisplay';
import { RGBColorPicker } from '@/components/RGBColorPicker';
import { ColorComparison } from '@/components/ColorComparison';
import { getGameForDate } from '@/utils/storage';
import { calculateSimilarity } from '@/utils/colorUtils';
import { GameScreen } from '@/types';
import { StatusBar } from 'expo-status-bar';

const MEMORIZE_DURATION = 5;
const TOTAL_ROUNDS = 5;

export default function PastGameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ date: string }>();
  const date = params.date || '';
  
  const [isLoading, setIsLoading] = useState(true);
  const [colors, setColors] = useState<string[]>([]);
  const [screen, setScreen] = useState<GameScreen>('loading');
  const [currentRound, setCurrentRound] = useState(0);
  const [targetColor, setTargetColor] = useState('');
  const [userColor, setUserColor] = useState('');
  const [score, setScore] = useState(0);
  const [scores, setScores] = useState<number[]>([]);

  useEffect(() => {
    loadGame();
  }, [date]);

  const loadGame = async () => {
    if (!date) { router.back(); return; }
    setIsLoading(true);
    const gameData = await getGameForDate(date);
    setColors(gameData.colors);
    setIsLoading(false);
    startRound(0, gameData.colors);
  };

  const startRound = (round: number, gameColors?: string[]) => {
    const colorsToUse = gameColors || colors;
    if (colorsToUse.length > 0 && round < TOTAL_ROUNDS) {
      setTargetColor(colorsToUse[round]);
      setCurrentRound(round);
      setScreen('memorize');
    }
  };

  const handleMemorizeComplete = () => setScreen('create');

  const handleColorConfirm = (color: string) => {
    setUserColor(color);
    const calculatedScore = calculateSimilarity(targetColor, color);
    setScore(calculatedScore);
    setScores(prev => [...prev, calculatedScore]);
    setScreen('result');
  };

  const handleNextRound = () => {
    const nextRound = currentRound + 1;
    if (nextRound >= TOTAL_ROUNDS) setScreen('completed');
    else startRound(nextRound);
  };

  if (isLoading) {
    return <View style={styles.loadingContainer}><StatusBar style="light" /><ActivityIndicator size="large" color="#6366f1" /></View>;
  }

  if (screen === 'completed') {
    const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '0';
    return (
      <View style={styles.completedContainer}>
        <StatusBar style="light" />
        <View style={styles.completedContent}>
          <Text style={styles.dateLabel}>Jogo de {formatDate(date)}</Text>
          <Text style={styles.completedEmoji}>🎉</Text>
          <Text style={styles.completedTitle}>Parabéns!</Text>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreCardLabel}>Média</Text>
            <Text style={[styles.scoreCardValue, { color: getAvgColor(parseFloat(avgScore)) }]}>{avgScore}%</Text>
          </View>
        </View>
        <View style={styles.footer}><TouchableOpacity style={styles.button} onPress={() => router.back()}><Text style={styles.buttonText}>Voltar</Text></TouchableOpacity></View>
      </View>
    );
  }

  if (screen === 'memorize') {
    return <><StatusBar style="light" /><ColorDisplay color={targetColor} duration={MEMORIZE_DURATION} onComplete={handleMemorizeComplete} currentRound={currentRound + 1} /></>;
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
    const isLastRound = currentRound >= TOTAL_ROUNDS - 1;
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

  return <View style={styles.loadingContainer}><StatusBar style="light" /><ActivityIndicator size="large" color="#6366f1" /></View>;
}

function getAvgColor(score: number): string {
  if (score >= 90) return '#34c759';
  if (score >= 70) return '#30d158';
  if (score >= 50) return '#ffd60a';
  if (score >= 30) return '#ff9500';
  return '#ff3b30';
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000000' },
  header: { paddingTop: 60, paddingHorizontal: 20, alignItems: 'flex-end' },
  roundBadge: { backgroundColor: 'rgba(99, 102, 241, 0.2)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  roundText: { color: '#6366f1', fontSize: 16, fontWeight: '600' },
  completedContainer: { flex: 1, backgroundColor: '#000000' },
  completedContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  dateLabel: { color: '#8e8e93', fontSize: 14, marginBottom: 16 },
  completedEmoji: { fontSize: 64, marginBottom: 16 },
  completedTitle: { color: '#ffffff', fontSize: 36, fontWeight: 'bold', marginBottom: 12 },
  scoreCard: { backgroundColor: '#1c1c1e', paddingVertical: 24, paddingHorizontal: 48, borderRadius: 20, alignItems: 'center' },
  scoreCardLabel: { color: '#8e8e93', fontSize: 14, marginBottom: 8 },
  scoreCardValue: { fontSize: 48, fontWeight: 'bold' },
  footer: { backgroundColor: '#1c1c1e', padding: 20, paddingBottom: 34, alignItems: 'center' },
  button: { backgroundColor: '#6366f1', paddingVertical: 18, borderRadius: 14, width: '100%', alignItems: 'center' },
  buttonText: { color: '#ffffff', fontSize: 17, fontWeight: '600' },
});
