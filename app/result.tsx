import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ColorComparison } from '@/components/ColorComparison';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    targetColor: string;
    userColor: string;
    score: string;
    roundIndex: string;
    totalRounds: string;
  }>();

  const targetColor = params.targetColor || '#000000';
  const userColor = params.userColor || '#000000';
  const score = parseFloat(params.score || '0');
  const roundIndex = parseInt(params.roundIndex || '0');
  const totalRounds = parseInt(params.totalRounds || '5');

  const isLastRound = roundIndex >= totalRounds - 1;

  return (
    <View style={styles.container}>
      <ColorComparison
        targetColor={targetColor}
        userColor={userColor}
        score={score}
      />

      <View style={styles.footer}>
        <Text style={styles.roundText}>
          Rodada {roundIndex + 1} de {totalRounds}
        </Text>

        <TouchableOpacity
          style={styles.nextButton}
          onPress={() => router.replace('/')}
        >
          <Text style={styles.nextButtonText}>
            {isLastRound ? 'Ver Resultado Final' : 'Próxima Rodada'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  footer: {
    backgroundColor: '#1c1c1e',
    padding: 20,
    paddingBottom: 34,
    alignItems: 'center',
  },
  roundText: {
    color: '#8e8e93',
    fontSize: 14,
    marginBottom: 16,
  },
  nextButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 18,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
});
