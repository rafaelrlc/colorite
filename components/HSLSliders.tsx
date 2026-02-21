import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, Dimensions, PanResponder, Text } from 'react-native';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 50, l: 50 };
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

interface HSLSlidersProps {
  onColorChange: (hex: string) => void;
  initialColor?: string;
}

export function HSLSliders({ onColorChange, initialColor }: HSLSlidersProps) {
  const initial = hexToHsl(initialColor || '#808080');
  const [hue, setHue] = useState(initial.h);
  const [saturation, setSaturation] = useState(initial.s);
  const [lightness, setLightness] = useState(initial.l);

  const hueRef = useRef(initial.h);
  const satRef = useRef(initial.s);
  const lightRef = useRef(initial.l);

  useEffect(() => {
    hueRef.current = hue;
    satRef.current = saturation;
    lightRef.current = lightness;
    onColorChange(hslToHex(hue, saturation, lightness));
  }, [hue, saturation, lightness]);

  const handleHueChange = useCallback((v: number) => setHue(v), []);
  const handleSatChange = useCallback((v: number) => setSaturation(v), []);
  const handleLightChange = useCallback((v: number) => setLightness(v), []);

  return (
    <View style={styles.container}>
      <View style={styles.topBorder} />
      <View style={styles.bottomBorder} />
      <SliderColumn
        value={hue}
        min={0}
        max={360}
        onChange={handleHueChange}
        getColor={(v) => hslToHex(v, saturation, lightness)}
      />
      <SliderColumn
        value={saturation}
        min={0}
        max={100}
        onChange={handleSatChange}
        getColor={(v) => hslToHex(hue, v, lightness)}
      />
      <SliderColumn
        value={lightness}
        min={0}
        max={100}
        onChange={handleLightChange}
        getColor={(v) => hslToHex(hue, saturation, v)}
      />
    </View>
  );
}

interface SliderColumnProps {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  getColor: (v: number) => string;
}

function SliderColumn({ value, min, max, onChange, getColor }: SliderColumnProps) {
  const containerRef = useRef<View>(null);
  const layoutHeight = useRef(0);
  const lastHaptic = useRef(0);
  const isDragging = useRef(false);

  const calculateValue = useCallback((y: number) => {
    if (layoutHeight.current === 0) return value;
    const safeY = Math.max(0, Math.min(layoutHeight.current, y));
    const ratio = 1 - safeY / layoutHeight.current;
    return Math.round(min + ratio * (max - min));
  }, [min, max, value]);

  const triggerHaptic = useCallback(() => {
    const now = Date.now();
    if (now - lastHaptic.current > 60) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      lastHaptic.current = now;
    }
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        isDragging.current = true;
        triggerHaptic();
        const y = evt.nativeEvent.locationY;
        const newValue = calculateValue(y);
        onChange(newValue);
      },
      onPanResponderMove: (evt) => {
        if (!isDragging.current) return;
        triggerHaptic();
        const y = evt.nativeEvent.locationY;
        const newValue = calculateValue(y);
        onChange(newValue);
      },
      onPanResponderRelease: () => {
        isDragging.current = false;
      },
      onPanResponderTerminate: () => {
        isDragging.current = false;
      },
    })
  ).current;

  const onLayout = useCallback((e: any) => {
    layoutHeight.current = e.nativeEvent.layout.height;
  }, []);

  const ratio = (value - min) / (max - min);
  const thumbPosition = (1 - ratio) * (layoutHeight.current || 0) - 18;

  const segments: React.ReactElement[] = [];
  const numSegments = 20;
  for (let i = 0; i < numSegments; i++) {
    const segValue = max - (i * (max - min) / numSegments);
    segments.push(
      <View
        key={i}
        style={[styles.segment, { backgroundColor: getColor(segValue) }]}
      />
    );
  }

  return (
    <View
      ref={containerRef}
      style={styles.slider}
      onLayout={onLayout}
      {...panResponder.panHandlers}
    >
      <View style={styles.segments}>{segments}</View>
      <View style={[styles.thumb, { top: Math.max(0, thumbPosition) }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: width * 0.4,
    flexDirection: 'row',
    gap: 2,
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
    backgroundColor: 'black',
    zIndex: 10,
  },
  bottomBorder: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: 'black',
    zIndex: 10,
  },
  slider: {
    flex: 1,
    marginTop: 20,
    marginBottom: 80,
  },
  segments: {
    flex: 1,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
  },
  thumb: {
    position: 'absolute',
    left: 4,
    right: 4,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'white',
  },
});
