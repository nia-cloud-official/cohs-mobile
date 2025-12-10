import React from 'react';
import { View } from 'react-native';
import { theme } from '@/theme';

export default function ConfettiBackdrop() {
  const dots = Array.from({ length: 40 }).map((_, i) => ({
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    size: Math.random() * 6 + 3,
    color: [theme.accentGold, theme.accentBlue, theme.accentPink, theme.accentMint][i % 4],
  }));
  return (
    <View style={{ position: 'absolute', inset: 0 }}>
      {dots.map((d, idx) => (
        <View
          key={idx}
          style={{
            position: 'absolute',
            left: d.left,
            top: d.top,
            width: d.size,
            height: d.size,
            borderRadius: d.size / 2,
            backgroundColor: d.color,
            opacity: 0.6,
          }}
        />
      ))}
    </View>
  );
}
