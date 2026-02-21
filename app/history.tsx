import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { CalendarView } from '@/components/CalendarView';
import { loadGameState } from '@/utils/storage';
import { DailyResult, GameState } from '@/types';
import { getScoreColor } from '@/utils/colorUtils';
import { StatusBar } from 'expo-status-bar';

export default function HistoryScreen() {
  const router = useRouter();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedDay, setSelectedDay] = useState<DailyResult | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadGameHistory();
  }, []);

  const loadGameHistory = async () => {
    const state = await loadGameState();
    setGameState(state);
  };

  const handleSelectDay = (date: string, result: DailyResult) => {
    setSelectedDay(result);
    setModalVisible(true);
  };

  const handlePlayPastGame = (date: string) => {
    router.push(`/past-game?date=${date}`);
  };

  const todayRoundsPlayed = gameState?.todayRoundsPlayed || 0;
  const todayScores = gameState?.todayScores || [];
  const todayAvg = todayScores.length > 0
    ? (todayScores.reduce((a, b) => a + b, 0) / todayScores.length).toFixed(1)
    : '0';

  return (
    <>
      <StatusBar style="light" />
      <ScrollView style={styles.container}>
        <View style={styles.todaySection}>
          <Text style={styles.sectionTitle}>Hoje</Text>
          <View style={styles.todayStats}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Rodadas</Text>
              <Text style={styles.statValue}>{todayRoundsPlayed}/5</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Média</Text>
              <Text style={[styles.statValue, { color: getScoreColor(parseFloat(todayAvg)) }]}>
                {todayAvg}%
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.calendarSection}>
          <Text style={styles.sectionTitle}>Calendário</Text>
          <Text style={styles.calendarHint}>Toque em um dia para ver detalhes ou jogar</Text>
          <CalendarView
            history={gameState?.history || {}}
            onSelectDay={handleSelectDay}
            onPlayPastGame={handlePlayPastGame}
          />
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Voltar ao Jogo</Text>
          </TouchableOpacity>
        </View>

        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedDay && (
                <>
                  <Text style={styles.modalTitle}>Dia {formatDateSimple(selectedDay.date)}</Text>
                  <View style={styles.modalScoreCard}>
                    <Text style={styles.modalScoreLabel}>Média</Text>
                    <Text style={[styles.modalScoreValue, { color: getScoreColor(selectedDay.averageScore) }]}>
                      {selectedDay.averageScore.toFixed(1)}%
                    </Text>
                  </View>
                  <View style={styles.roundsList}>
                    {selectedDay.scores.map((score, index) => (
                      <View key={index} style={styles.roundItem}>
                        <Text style={styles.roundNumber}>Rodada {index + 1}</Text>
                        <Text style={[styles.roundScore, { color: getScoreColor(score) }]}>
                          {score.toFixed(1)}%
                        </Text>
                      </View>
                    ))}
                  </View>
                  <TouchableOpacity
                    style={styles.playAgainButton}
                    onPress={() => {
                      setModalVisible(false);
                      handlePlayPastGame(selectedDay.date);
                    }}
                  >
                    <Text style={styles.playAgainText}>Jogar Novamente</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.closeButtonText}>Fechar</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </Modal>
      </ScrollView>
    </>
  );
}

function formatDateSimple(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'short',
  });
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  todaySection: {
    padding: 20,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  calendarHint: {
    color: '#8e8e93',
    fontSize: 13,
    marginBottom: 16,
  },
  todayStats: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1c1c1e',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  statLabel: {
    color: '#8e8e93',
    fontSize: 14,
    marginBottom: 8,
  },
  statValue: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  calendarSection: {
    padding: 20,
    paddingTop: 0,
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1c1c1e',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  modalTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalScoreCard: {
    backgroundColor: '#2c2c2e',
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  modalScoreLabel: {
    color: '#8e8e93',
    fontSize: 14,
    marginBottom: 4,
  },
  modalScoreValue: {
    fontSize: 40,
    fontWeight: 'bold',
  },
  roundsList: {
    marginBottom: 20,
  },
  roundItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2c2c2e',
  },
  roundNumber: {
    color: '#8e8e93',
    fontSize: 15,
  },
  roundScore: {
    fontSize: 17,
    fontWeight: '600',
  },
  playAgainButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  playAgainText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    backgroundColor: '#2c2c2e',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
});
