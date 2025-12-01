// taskhero/app/(modals)/task-detail.tsx
import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { Text, Button, useTheme, Surface, IconButton, Divider } from "react-native-paper";
import { useLocalSearchParams, router } from "expo-router";
import * as Notifications from "expo-notifications";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { loadTasks, saveTasks } from "../../storage/storage";

export default function TaskDetailModal() {
  const { id, name, deadline } = useLocalSearchParams();
  const theme = useTheme();

  // Helper untuk format tanggal
  const displayDate = typeof deadline === 'string' 
    ? new Date(deadline).toLocaleString("id-ID", { 
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', 
        hour: '2-digit', minute: '2-digit' 
      }) 
    : "-";

  // Helper untuk status deadline (Sama seperti di Home)
  const getDeadlineStatus = (isoString: string) => {
    if (typeof isoString !== 'string') return null;
    const date = new Date(isoString);
    const now = new Date();
    const diffHours = (date.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours < 0) return { label: "Terlewat", color: theme.colors.error, icon: "exclamationmark.circle.fill" };
    if (diffHours < 24) return { label: "Mendesak", color: "#FB8C00", icon: "hourglass" };
    return { label: "Aman", color: theme.colors.secondary, icon: "checkmark.circle.fill" };
  };

  const status = getDeadlineStatus(deadline as string);

  async function deleteTask() {
    const tasks = await loadTasks();
    const taskToDelete = tasks.find(t => t.id === id);
    
    if (taskToDelete?.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(taskToDelete.notificationId);
    }

    const updated = tasks.filter((t) => t.id !== id);
    await saveTasks(updated);
    router.back();
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header Kecil dengan Tombol Back */}
      <View style={styles.appBar}>
        <IconButton icon="arrow-left" iconColor={theme.colors.onBackground} onPress={() => router.back()} />
        <Text variant="titleMedium" style={{ fontWeight: 'bold', color: theme.colors.onBackground }}>
          Detail Misi
        </Text>
        <View style={{ width: 48 }} /> {/* Spacer agar teks di tengah */}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* KARTU UTAMA */}
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={2}>
          
          {/* Ikon Besar */}
          <View style={[styles.iconContainer, { backgroundColor: theme.colors.primary + '15' }]}>
            <IconSymbol name="doc.text.fill" size={48} color={theme.colors.primary} />
          </View>

          <Text variant="headlineSmall" style={[styles.taskTitle, { color: theme.colors.onSurface }]}>
            {name}
          </Text>

          <Divider style={{ marginVertical: 20, width: '100%' }} />

          {/* Info Deadline */}
          <View style={styles.infoSection}>
            <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
              Target Selesai
            </Text>
            <View style={[styles.infoRow, { backgroundColor: theme.colors.background }]}>
              <IconSymbol name="calendar" size={20} color={theme.colors.onSurfaceVariant} />
              <Text variant="bodyLarge" style={{ fontWeight: '600', marginLeft: 12, color: theme.colors.onSurface }}>
                {displayDate}
              </Text>
            </View>
          </View>

          {/* Info Status */}
          {status && (
            <View style={styles.infoSection}>
              <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
                Status Waktu
              </Text>
              <View style={[styles.infoRow, { backgroundColor: status.color + '15' }]}>
                <IconSymbol name={status.icon as any} size={20} color={status.color} />
                <Text variant="bodyLarge" style={{ fontWeight: 'bold', marginLeft: 12, color: status.color }}>
                  {status.label}
                </Text>
              </View>
            </View>
          )}
        </Surface>
      </ScrollView>

      {/* FOOTER ACTIONS */}
      <View style={[styles.footer, { backgroundColor: theme.colors.surface }]}>
        <Button 
          mode="contained" 
          buttonColor={theme.colors.error} 
          textColor="white" 
          icon="trash-can-outline"
          onPress={deleteTask}
          contentStyle={{ height: 50 }}
          style={{ borderRadius: 12 }}
        >
          Hapus Misi
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 10, paddingHorizontal: 8, height: 60,
  },
  scrollContent: { padding: 20 },
  
  card: {
    borderRadius: 24, padding: 24, alignItems: 'center',
    marginBottom: 20,
  },
  iconContainer: {
    width: 80, height: 80, borderRadius: 40,
    justifyContent: 'center', alignItems: 'center', marginBottom: 16
  },
  taskTitle: {
    fontWeight: 'bold', textAlign: 'center', letterSpacing: 0.5,
  },
  
  infoSection: { width: '100%', marginBottom: 16 },
  infoRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, borderRadius: 12,
  },

  footer: {
    padding: 20, paddingBottom: 30,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    elevation: 20, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10,
  },
});