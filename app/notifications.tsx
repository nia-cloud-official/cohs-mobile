import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { theme } from '@/theme';
import { fetchNotifications, markNotificationRead } from '@/api';

export default function NotificationsScreen() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetchNotifications();
      setItems(res);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(id: number) {
    await markNotificationRead(id);
    await load();
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text style={{ color: theme.text, fontSize: 24, fontWeight: '700' }}>
          Notifications
        </Text>
        {loading ? (
          <Text style={{ color: theme.textMuted, marginTop: 16 }}>Loading…</Text>
        ) : null}
        <View style={{ marginTop: 16 }}>
          {items.map((n) => (
            <View
              key={n.id}
              style={{
                backgroundColor: theme.cardDark,
                borderRadius: 12,
                padding: 12,
                borderWidth: 1,
                borderColor: theme.border,
                marginBottom: 10,
                opacity: n.is_read ? 0.6 : 1,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '700' }}>{n.title}</Text>
              <Text style={{ color: theme.textMuted, marginTop: 4 }}>{n.body}</Text>
              <Text style={{ color: theme.textMuted, marginTop: 4, fontSize: 12 }}>
                {new Date(n.created_at).toLocaleString()}
              </Text>
              {!n.is_read ? (
                <TouchableOpacity onPress={() => markRead(n.id)} style={{ marginTop: 8 }}>
                  <Text style={{ color: theme.accentMint, fontWeight: '700' }}>Mark as read</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ))}
          {!items.length && !loading ? (
            <Text style={{ color: theme.textMuted, marginTop: 12 }}>No notifications.</Text>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
