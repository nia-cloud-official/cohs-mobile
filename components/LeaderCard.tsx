import React from 'react';
import { View, Text, Image } from 'react-native';
import { theme } from '@/theme';

export function LeaderCard({ name, avatarUrl }: { name: string; avatarUrl?: string }) {
  return (
    <View style={{ alignItems: 'center', marginTop: 24 }}>
      <Text style={{ color: theme.text, fontSize: 24, fontWeight: '700' }}>Leaderboard</Text>
      <View style={{ marginTop: 16, alignItems: 'center' }}>
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: theme.cardDark,
            borderWidth: 2,
            borderColor: theme.border,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={{ width: '100%', height: '100%' }} />
          ) : (
            <Text style={{ color: theme.textMuted, fontSize: 32 }}>🙂</Text>
          )}
        </View>
        <Text style={{ color: theme.text, fontSize: 18, fontWeight: '600', marginTop: 12 }}>{name}</Text>
      </View>
    </View>
  );
}
