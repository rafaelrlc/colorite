import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { HSLSliders } from './HSLSliders';

const { width } = Dimensions.get('window');

interface RGBColorPickerProps {
  onConfirm: (color: string) => void;
  initialColor?: string;
  currentRound: number;
}

export function RGBColorPicker({ onConfirm, initialColor, currentRound }: RGBColorPickerProps) {
  const [currentColor, setCurrentColor] = useState(initialColor || '#808080');

  useEffect(() => {
    if (initialColor) {
      setCurrentColor(initialColor);
    }
  }, [initialColor]);

  const handleColorChange = (hex: string) => {
    setCurrentColor(hex);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.colorPreview, { backgroundColor: currentColor }]}>
        <View style={styles.roundBadge}>
          <Text style={styles.roundText}>{currentRound}/5</Text>
        </View>
        
        <HSLSliders onColorChange={handleColorChange} initialColor={initialColor} />
        
        <TouchableOpacity style={styles.confirmButton} onPress={() => onConfirm(currentColor)} activeOpacity={0.7}>
          <Text style={styles.confirmIcon}>→</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  colorPreview: {
    flex: 1,
  },
  roundBadge: {
    position: 'absolute',
    top: 56,
    right: 16,
    zIndex: 10,
  },
  roundText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  confirmButton: {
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
  confirmIcon: {
    fontSize: 28,
    color: '#000',
    fontWeight: '300',
  },
});
