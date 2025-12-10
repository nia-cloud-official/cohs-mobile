import React from 'react';
import { View, Text } from 'react-native';
import { theme } from '@/theme';

export function ResultRow({
  moduleName,
  code,
  percentage,
  symbol,
}: {
  moduleName: string;
  code: string;
  percentage?: number;
  symbol?: 'D' | 'C' | 'P' | 'F';
}) {
  const badgeColor =
    symbol === 'D' ? theme.accentGold :
    symbol === 'C' ? theme.accentBlue :
    symbol === 'P' ? theme.accentMint :
    symbol === 'F' ? theme.accentPink : theme.textMuted;

  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 12,
        backgroundColor: theme.cardDark,
        borderRadius: 10,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      <View>
        <Text style={{ color: theme.text, fontWeight: '600' }}>{moduleName}</Text>
        <Text style={{ color: theme.textMuted, fontSize: 12 }}>{code}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={{ color: theme.text, fontWeight: '700' }}>
          {typeof percentage === 'number' ? `${percentage}%` : '—'}
        </Text>
        <View
          style={{
            marginTop: 4,
            backgroundColor: badgeColor,
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: '#000', fontWeight: '700' }}>{symbol ?? 'N/A'}</Text>
        </View>
      </View>
    </View>
  );
}
