import { RGB, HexColor } from '@/types';

export function hexToRgb(hex: HexColor): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): HexColor {
  const toHex = (n: number) => {
    const hex = Math.max(0, Math.min(255, Math.round(n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function calculateSimilarity(color1: HexColor, color2: HexColor): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  const rmean = (rgb1.r + rgb2.r) / 2;
  const r = rgb1.r - rgb2.r;
  const g = rgb1.g - rgb2.g;
  const b = rgb1.b - rgb2.b;
  
  const distance = Math.sqrt(
    (2 + rmean / 256) * r * r +
    4 * g * g +
    (2 + (255 - rmean) / 256) * b * b
  );
  
  const maxDistance = 764.83;
  return Math.max(0, Math.min(100, 100 - (distance / maxDistance * 100)));
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

export function generateDailyColors(date: string, count: number = 5): HexColor[] {
  const colors: HexColor[] = [];
  
  for (let i = 0; i < count; i++) {
    const seed = hashCode(`${date}-${i}`);
    const random = seededRandom(seed);
    
    const r = Math.floor(random() * 256);
    const g = Math.floor(random() * 256);
    const b = Math.floor(random() * 256);
    
    colors.push(rgbToHex(r, g, b));
  }
  
  return colors;
}

export function getTodayDateString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function getScoreColor(score: number): string {
  if (score >= 90) return '#22c55e';
  if (score >= 70) return '#84cc16';
  if (score >= 50) return '#eab308';
  if (score >= 30) return '#f97316';
  return '#ef4444';
}

export function getScoreMessage(score: number): string {
  if (score >= 95) return 'Perfeito!';
  if (score >= 90) return 'Excelente!';
  if (score >= 80) return 'Muito bom!';
  if (score >= 70) return 'Bom!';
  if (score >= 60) return 'Nada mal!';
  if (score >= 50) return 'Razoável';
  if (score >= 40) return 'Pode melhorar';
  if (score >= 30) return 'Quase lá...';
  return 'Tente novamente!';
}
