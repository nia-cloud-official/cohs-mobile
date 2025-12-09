import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image } from 'react-native';
import { theme } from '../../app/src/theme';
import { studentLogin, setToken } from '../../app/src/api';

export default function LoginScreen({ navigation }: any) {
  const [studentNumber, setStudentNumber] = useState('');
  const [password, setPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [error, setError] = useState('');

  async function onSubmit() {
    setError('');
    try {
      const data = await studentLogin(studentNumber.trim(), password || undefined, avatarUrl || undefined);
      await setToken(data.token);
      navigation.replace('Home', { profile: data.student });
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Login failed');
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, padding: 24, justifyContent: 'center' }}>
      <Text style={{ color: theme.text, fontSize: 24, fontWeight: '700', marginBottom: 12 }}>COHS Student Login</Text>
      <Text style={{ color: theme.textMuted, marginBottom: 12 }}>
        First time: enter your student number, choose an avatar URL, and set a password.
      </Text>
      <TextInput
        placeholder="Student number"
        placeholderTextColor={theme.textMuted}
        value={studentNumber}
        onChangeText={setStudentNumber}
        style={{ color: theme.text, backgroundColor: theme.cardDark, borderColor: theme.border, borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 12 }}
      />
      <TextInput
        placeholder="Password"
        placeholderTextColor={theme.textMuted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ color: theme.text, backgroundColor: theme.cardDark, borderColor: theme.border, borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 12 }}
      />
      <TextInput
        placeholder="Avatar URL (optional for first-time)"
        placeholderTextColor={theme.textMuted}
        value={avatarUrl}
        onChangeText={setAvatarUrl}
        style={{ color: theme.text, backgroundColor: theme.cardDark, borderColor: theme.border, borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 12 }}
      />
      {avatarUrl ? (
        <Image source={{ uri: avatarUrl }} style={{ width: 64, height: 64, borderRadius: 32, marginBottom: 12 }} />
      ) : null}
      {error ? <Text style={{ color: theme.accentPink, marginBottom: 12 }}>{error}</Text> : null}
      <TouchableOpacity onPress={onSubmit} style={{ backgroundColor: theme.accentBlue, padding: 12, borderRadius: 8 }}>
        <Text style={{ color: '#000', textAlign: 'center', fontWeight: '700' }}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
}
