import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, PanResponder, Dimensions } from 'react-native';

const SLIDER_HEIGHT = 220;

interface ColorPickerSliderProps {
  value: number;
  onChange: (value: number) => void;
  colorType: 'red' | 'green' | 'blue';
  label: string;
}

const colorConfig = {
  red: { 
    color: '#ff3b30', 
    gradientColors: ['#000000', '#ff3b30'],
    lightColor: 'rgba(255, 59, 48, 0.3)'
  },
  green: { 
    color: '#34c759', 
    gradientColors: ['#000000', '#34c759'],
    lightColor: 'rgba(52, 199, 89, 0.3)'
  },
  blue: { 
    color: '#007aff', 
    gradientColors: ['#000000', '#007aff'],
    lightColor: 'rgba(0, 122, 255, 0.3)'
  },
};

export function ColorPickerSlider({
  value,
  onChange,
  colorType,
  label,
}: ColorPickerSliderProps) {
  const config = colorConfig[colorType];
  const [sliderHeight, setSliderHeight] = useState(SLIDER_HEIGHT);
  const [isDragging, setIsDragging] = useState(false);

  const updateValue = (y: number, height: number) => {
    const relativeY = Math.max(0, Math.min(height, y));
    const newValue = Math.round(255 - (relativeY / height) * 255);
    onChange(newValue);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        setIsDragging(true);
        updateValue(evt.nativeEvent.locationY, sliderHeight);
      },
      onPanResponderMove: (evt) => {
        updateValue(evt.nativeEvent.locationY, sliderHeight);
      },
      onPanResponderRelease: () => {
        setIsDragging(false);
      },
      onPanResponderTerminate: () => {
        setIsDragging(false);
      },
    })
  ).current;

  const thumbPosition = (1 - value / 255) * sliderHeight;

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: config.color }]}>{label}</Text>
      
      <View style={styles.sliderWrapper}>
        <View
          style={[
            styles.sliderContainer,
            { height: sliderHeight },
            isDragging && styles.sliderActive,
          ]}
          {...panResponder.panHandlers}
          onLayout={(e) => setSliderHeight(e.nativeEvent.layout.height)}
        >
          <View style={[styles.sliderFill, { backgroundColor: config.color }]} />
          
          <View
            style={[
              styles.sliderThumb,
              {
                backgroundColor: config.color,
                top: thumbPosition - 22,
                shadowColor: config.color,
              },
              isDragging && styles.thumbActive,
            ]}
          >
            <Text style={styles.thumbValue}>{value}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginHorizontal: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 1,
  },
  sliderWrapper: {
    alignItems: 'center',
  },
  sliderContainer: {
    width: 50,
    height: SLIDER_HEIGHT,
    backgroundColor: '#2c2c2e',
    borderRadius: 25,
    position: 'relative',
    overflow: 'hidden',
  },
  sliderActive: {
    backgroundColor: '#3c3c3e',
  },
  sliderFill: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    opacity: 0.15,
  },
  sliderThumb: {
    position: 'absolute',
    width: 46,
    height: 46,
    borderRadius: 23,
    left: 2,
    borderWidth: 3,
    borderColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  thumbActive: {
    transform: [{ scale: 1.1 }],
  },
  thumbValue: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
