import React, { useState } from 'react';
import { Modal, View, Platform, Button } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { theme } from '@/theme';

export function DatePickerModal({
  visible,
  onClose,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  onSelect: (dateISO: string) => void;
}) {
  const [date, setDate] = useState(new Date());
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: theme.cardDark, borderRadius: 12, padding: 12 }}>
          {Platform.OS === 'ios' ? (
            <>
              <DateTimePicker value={date} mode="date" onChange={(_, d) => d && setDate(d)} />
              <View style={{ marginTop: 8 }}>
                <Button title="Select date" onPress={() => onSelect(date.toISOString().slice(0, 10))} />
              </View>
            </>
          ) : (
            <DateTimePicker
              value={date}
              mode="date"
              onChange={(e, d) => {
                if (e.type === 'set' && d) {
                  onSelect(d.toISOString().slice(0, 10));
                } else {
                  onClose();
                }
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}
