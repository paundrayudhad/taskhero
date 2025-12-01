// taskhero/app/(modals)/add-task.tsx
import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { TextInput, Button, Text, useTheme, Surface } from "react-native-paper";
import { DatePickerModal, TimePickerModal } from "react-native-paper-dates";
import { IconSymbol } from "@/components/ui/icon-symbol";
import uuid from "react-native-uuid";
import { router } from "expo-router";
import * as Notifications from "expo-notifications";
import { loadTasks, saveTasks } from "../../storage/storage";

export default function AddTaskModal() {
  const theme = useTheme();
  const [taskName, setTaskName] = useState("");
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [openTimePicker, setOpenTimePicker] = useState(false);

  const saveTask = async () => {
    if (!taskName || !deadline) return;
    
    let notifId = undefined;
    
    // Hitung waktu 15 menit sebelum deadline
    // 15 menit * 60 detik * 1000 milidetik
    const notificationTime = new Date(deadline.getTime() - 15 * 60 * 1000);

    // Hanya jadwalkan jika waktu notifikasi (15 menit sebelum deadline) masih di masa depan
    if (notificationTime > new Date()) {
      try {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status === 'granted') {
          notifId = await Notifications.scheduleNotificationAsync({
            content: { 
              title: "⏳ Segera Deadline!", 
              body: `Tugas "${taskName}" berakhir dalam 15 menit. Semangat!`, 
              sound: true 
            },
            trigger: { date: notificationTime }, // Pemicu diubah ke waktu notifikasi
          });
        }
      } catch (error) {
        console.log("Gagal set notifikasi:", error);
      }
    }

    const newTask = {
      id: uuid.v4().toString(),
      name: taskName,
      deadline: deadline.toISOString(),
      notificationId: notifId,
    };
    
    const tasks = await loadTasks();
    await saveTasks([...tasks, newTask]);
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <Text variant="headlineSmall" style={{ fontWeight: 'bold', marginBottom: 24, textAlign:'center', color: theme.colors.onBackground }}>
          Buat Misi Baru 🚀
        </Text>

        <TextInput
          mode="outlined"
          label="Judul Misi"
          placeholder="Contoh: Push Rank, Skripsi"
          value={taskName}
          onChangeText={setTaskName}
          style={{ marginBottom: 16, backgroundColor: theme.colors.surface }}
          right={<TextInput.Icon icon="pencil" />}
        />

        <TouchableOpacity onPress={() => setOpenDatePicker(true)}>
          <View style={[styles.dateInput, { borderColor: theme.colors.outline, backgroundColor: theme.colors.surface }]}>
            <IconSymbol name="calendar" size={24} color={theme.colors.primary} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>Target Selesai</Text>
              <Text variant="bodyLarge" style={{ fontWeight: '500', color: theme.colors.onSurface }}>
                {deadline 
                  ? deadline.toLocaleString("id-ID", { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                  : "Pilih Tanggal & Waktu"}
              </Text>
            </View>
            <IconSymbol name="chevron.right" size={20} color={theme.colors.onSurfaceVariant} />
          </View>
        </TouchableOpacity>

        {/* Date Pickers */}
        <DatePickerModal
          locale="id" mode="single" visible={openDatePicker} onDismiss={() => setOpenDatePicker(false)}
          date={deadline || new Date()}
          onConfirm={(params) => {
            setOpenDatePicker(false);
            if (params.date) {
              const temp = new Date(params.date);
              const now = new Date();
              temp.setHours(now.getHours() + 1); temp.setMinutes(0);
              setDeadline(temp);
              setOpenTimePicker(true);
            }
          }}
        />
        <TimePickerModal
          visible={openTimePicker} onDismiss={() => setOpenTimePicker(false)}
          hours={deadline?.getHours() ?? 12} minutes={deadline?.getMinutes() ?? 0}
          onConfirm={(params) => {
            setOpenTimePicker(false);
            if (deadline) {
              const final = new Date(deadline);
              final.setHours(params.hours); final.setMinutes(params.minutes);
              setDeadline(final);
            }
          }}
        />
      </View>

      <View style={[styles.footer, { backgroundColor: theme.colors.surface }]}>
        <Button 
          mode="contained" 
          onPress={saveTask} 
          disabled={!taskName || !deadline} 
          style={{ borderRadius: 12, paddingVertical: 4 }}
        >
          Mulai Misi
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 24 },
  dateInput: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 8, padding: 16, marginBottom: 20
  },
  footer: { 
    padding: 20, paddingBottom: 40,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    elevation: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5
  },
});