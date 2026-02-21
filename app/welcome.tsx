import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { getUserName, saveUserName } from '@/utils/storage';
import { StatusBar } from 'expo-status-bar';

export default function WelcomeScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const userName = await getUserName();
    if (userName) {
      router.replace('/');
    } else {
      setIsLoading(false);
    }
  };

  const handleStart = async () => {
    if (name.trim().length > 0) {
      await saveUserName(name.trim());
      router.replace('/');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" />
      
      <View style={styles.content}>
        <Text style={styles.logo}>Colorite</Text>
        <Text style={styles.tagline}>Teste sua memória de cores</Text>
        
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Como você se chama?</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Seu nome"
            placeholderTextColor="#8e8e93"
            autoCapitalize="words"
            autoCorrect={false}
            maxLength={20}
          />
        </View>

        <TouchableOpacity 
          style={[styles.button, name.trim().length === 0 && styles.buttonDisabled]}
          onPress={handleStart}
          disabled={name.trim().length === 0}
        >
          <Text style={styles.buttonText}>Começar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logo: {
    color: '#ffffff',
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 8,
    letterSpacing: 2,
  },
  tagline: {
    color: '#8e8e93',
    fontSize: 16,
    marginBottom: 60,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 40,
  },
  label: {
    color: '#ffffff',
    fontSize: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#1c1c1e',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 18,
    color: '#ffffff',
    textAlign: 'center',
    width: '100%',
  },
  button: {
    backgroundColor: '#6366f1',
    paddingVertical: 18,
    paddingHorizontal: 60,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#3c3c3e',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
});
