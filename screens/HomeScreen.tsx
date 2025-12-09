import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { theme } from '../../app/src/theme';
import { fetchModules, fetchProfile, fetchResultsByDate } from '../../app/src/api';
import ConfettiBackdrop from '../../app/src/components/ConfettiBackdrop';
import { LeaderCard } from '../../app/src/components/LeaderCard';
import { DatePickerModal } from '../../app/src/components/DatePickerModal';
import { ResultRow } from '../../app/src/components/ResultRow';

export default function HomeScreen({ navigation, route }: any) {
  const [profile, setProfile] = useState(route.params?.profile || null);
  const [modules, setModules] = useState<{ id: number; code: string; name: string }[]>([]);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [singleResult, setSingleResult] = useState<any | null>(null);
  const [dateLabel, setDateLabel] = useState<string>('');

  useEffect(() => {
    (async () => {
      const prof = profile || (await fetchProfile());
      setProfile(prof);
      const mods = await fetchModules();
      setModules(mods);
    })();
  }, []);

  function openPicker(moduleId: number | null) {
    setSelectedModuleId(moduleId);
    setPickerVisible(true);
  }

  async function onSelectDate(dateISO: string) {
    setPickerVisible(false);
    setDateLabel(dateISO);
    if (selectedModuleId) {
      const { result } = await fetchResultsByDate(dateISO, selectedModuleId);
      setSingleResult(result || null);
      setResults([]);
    } else {
      const { results } = await fetchResultsByDate(dateISO);
      setResults(results || []);
      setSingleResult(null);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ConfettiBackdrop />
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <LeaderCard name={profile?.full_name || ''} avatarUrl={profile?.avatar_url} />
        <Text style={{ color: theme.textMuted, textAlign: 'center', marginTop: 8 }}>
          {profile?.course_name}
        </Text>

        <View style={{ marginTop: 24 }}>
          <TouchableOpacity
            onPress={() => openPicker(null)}
            style={{
              backgroundColor: theme.cardDark,
              borderRadius: 14,
              padding: 16,
              borderWidth: 1,
              borderColor: theme.border,
              marginBottom: 12,
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '700' }}>All modules • pick a date 📅</Text>
            {dateLabel ? (
              <Text style={{ color: theme.textMuted, marginTop: 6 }}>Selected: {dateLabel}</Text>
            ) : null}
          </TouchableOpacity>

          {modules.map((m, idx) => (
            <TouchableOpacity
              key={m.id}
              onPress={() => openPicker(m.id)}
              style={{
                backgroundColor: theme.cardDark,
                borderRadius: 14,
                padding: 16,
                borderWidth: 1,
                borderColor: theme.border,
                marginBottom: 10,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: theme.text, fontWeight: '700' }}>{m.name}</Text>
                <Text style={{ color: theme.textMuted }}>{m.code} • 📅</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {dateLabel ? (
          <View style={{ marginTop: 16 }}>
            <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 8 }}>
              Results for {dateLabel}
            </Text>
            {singleResult ? (
              <ResultRow
                moduleName={singleResult?.module_name || '—'}
                code={singleResult?.code || ''}
                percentage={singleResult?.percentage}
                symbol={singleResult?.symbol}
              />
            ) : (
              results.map((r, i) => (
                <ResultRow
                  key={`${r.module_id}-${i}`}
                  moduleName={r.module_name}
                  code={r.code}
                  percentage={r.percentage}
                  symbol={r.symbol}
                />
              ))
            )}
          </View>
        ) : null}

        <TouchableOpacity
          onPress={() => navigation.navigate('Notifications')}
          style={{ marginTop: 24, alignSelf: 'center' }}
        >
          <Text style={{ color: theme.accentBlue, fontWeight: '700' }}>View notifications ➜</Text>
        </TouchableOpacity>
      </ScrollView>

      <DatePickerModal
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={onSelectDate}
      />
    </View>
  );
}
