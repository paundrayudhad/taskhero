// taskhero/app/(tabs)/index.tsx
import React, { useState, useCallback } from "react";
import { View, FlatList, StyleSheet, Alert } from "react-native";
import { FAB, IconButton, useTheme, Text, Surface } from "react-native-paper";
import { router, useFocusEffect } from "expo-router";
import * as Notifications from "expo-notifications";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, Layout } from "react-native-reanimated";

import { Task, UserStats } from "../../storage/types";
import { loadTasks, saveTasks, loadStats, saveStats, initialStats } from "../../storage/storage";

export default function MainScreen() {
  const theme = useTheme(); // <-- Ini sekarang menggunakan tema kustom kita
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<UserStats>(initialStats);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    const t = await loadTasks();
    t.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
    setTasks(t);
    const s = await loadStats();
    setStats(s);
  }

  // --- Perbaikan Palet Warna Status Deadline ---
  const getDeadlineStatus = (isoString: string) => {
      const deadline = new Date(isoString);
      const now = new Date();
      const diffHours = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
  
      // Gunakan RGBA untuk background agar transparan & cocok di dark mode
      if (diffHours < 0) {
        return { 
          color: "#FF453A", // Merah terang
          label: "Terlewat", 
          bg: "rgba(255, 69, 58, 0.15)" // Merah transparan
        }; 
      }
      if (diffHours < 24) {
        return { 
          color: "#FF9800", // Oranye
          label: "Hari ini", 
          bg: "rgba(255, 152, 0, 0.15)" // Oranye transparan
        }; 
      }
      return { 
        color: "#4CAF50", // Hijau
        label: "Aman", 
        bg: "rgba(76, 175, 80, 0.15)" // Hijau transparan
      }; 
    };

  const formatDisplayDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleString("id-ID", {
        weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
      });
    } catch { return "-"; }
  };

  async function completeTask(task: Task) {
    // ... (Logika completeTask sama seperti sebelumnya) ...
    const today = new Date().toDateString();
    let newStreak = stats.streak;
    let lastDate = stats.lastCompletionDate ? new Date(stats.lastCompletionDate).toDateString() : null;

    if (lastDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      if (lastDate === yesterday.toDateString()) newStreak += 1;
      else newStreak = 1;
    }

    const xpGained = 50; 
    let newXp = stats.xp + xpGained;
    let newLevel = stats.level;
    const xpToNextLevel = newLevel * 100;

    if (newXp >= xpToNextLevel) {
      newLevel += 1;
      newXp = newXp - xpToNextLevel;
      Alert.alert("🎉 LEVEL UP!", `Kamu naik ke Level ${newLevel}!`);
    }

    const newStats = { ...stats, level: newLevel, xp: newXp, streak: newStreak, lastCompletionDate: new Date().toISOString() };
    setStats(newStats);
    await saveStats(newStats);
    await deleteTaskOnly(task);
  }

  async function deleteTaskOnly(task: Task) {
    if (task.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(task.notificationId);
    }
    const updated = tasks.filter((t) => t.id !== task.id);
    setTasks(updated);
    await saveTasks(updated);
  }

  return (
    // Gunakan background dari tema (agak abu kebiruan)
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      
      {/* --- HERO CARD: Gradasi Baru --- */}
      <View style={styles.headerContainer}>
        <LinearGradient
          // Gradasi Ungu ke Biru yang lebih segar dan modern
          colors={['#7F53AC', '#647DEE']}
          style={styles.gradientCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.heroTitle}>TaskHero</Text>
              <Text style={styles.heroSubtitle}>Level {stats.level} Explorer</Text>
            </View>
            <View style={styles.streakBadge}>
              <Text style={{ fontSize: 16, fontWeight:'bold', color: '#FFD700' }}>🔥 {stats.streak}</Text>
            </View>
          </View>

          <View style={styles.xpContainer}>
            <Text style={styles.xpText}>{stats.xp} / {stats.level * 100} XP</Text>
            <View style={styles.xpBarBackground}>
              <View 
                style={[
                  styles.xpBarFill, 
                  // Progress bar warna Kuning Emas
                  { width: `${(stats.xp / (stats.level * 100)) * 100}%`, backgroundColor: '#FFD700' }
                ]} 
              />
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Gunakan warna teks dari tema */}
      <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
        Misi Aktif ({tasks.length})
      </Text>

      {tasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={{ fontSize: 60, marginBottom: 10 }}>✨</Text>
          <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
            Semua misi selesai!{"\n"}Siap untuk tantangan berikutnya?
          </Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const status = getDeadlineStatus(item.deadline);
            return (
              <Animated.View 
                entering={FadeInDown.delay(index * 100).springify()} 
                layout={Layout.springify()}
              >
                {/* Kartu tugas menggunakan warna surface (putih bersih) */}
                <Surface style={[styles.taskCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
                  <View style={styles.cardLeft}>
                    {/* Garis indikator warna di kiri */}
                    <View style={[styles.statusLine, { backgroundColor: status.lineColor }]} />
                    
                    <View style={styles.cardContent}>
                      <Text variant="titleMedium" style={[styles.taskName, { color: theme.colors.onSurface }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View style={styles.metaRow}>
                        {/* Chip status dengan background pastel */}
                        <View style={[styles.statusChip, { backgroundColor: status.bg }]}>
                          <Text style={{ color: status.color, fontSize: 11, fontWeight: '700' }}>
                            {status.label}
                          </Text>
                        </View>
                        <Text style={[styles.deadlineText, { color: theme.colors.onSurfaceVariant }]}>
                          ⏰ {formatDisplayDate(item.deadline)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.cardActions}>
                    <IconButton 
                      icon="checkbox-marked-circle-outline" 
                      // Tombol selesai menggunakan warna Secondary (Hijau) agar terlihat positif
                      iconColor={theme.colors.secondary} 
                      size={30} 
                      onPress={() => completeTask(item)} 
                    />
                    <IconButton 
                      icon="chevron-right" 
                      size={22} 
                      iconColor={theme.colors.outline}
                      onPress={() => router.push({
                        pathname: "/(modals)/task-detail",
                        params: { id: item.id, name: item.name, deadline: item.deadline }
                      })}
                    />
                  </View>
                </Surface>
              </Animated.View>
            );
          }}
        />
      )}

      <FAB
        icon="plus"
        label="Baru"
        onPress={() => router.push("/(modals)/add-task")}
        // FAB menggunakan warna Primary baru (Biru Indigo)
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="white"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 50 },
  
  headerContainer: { marginBottom: 24, borderRadius: 24, overflow: 'hidden', elevation: 8, shadowColor: '#647DEE', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: {width: 0, height: 4} },
  gradientCard: { padding: 24 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  heroTitle: { fontSize: 28, fontWeight: '900', color: 'white', letterSpacing: 0.5 },
  heroSubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  streakBadge: { backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,215,0,0.3)' },
  
  xpText: { color: 'white', fontSize: 13, marginBottom: 8, fontWeight: '700' },
  xpBarBackground: { height: 10, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 5 },
  xpBarFill: { height: '100%', borderRadius: 5 },

  sectionTitle: { fontWeight: '700', marginBottom: 16, marginLeft: 4, fontSize: 18 },

  taskCard: {
    borderRadius: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' // Outline sangat halus
  },
  cardLeft: { flexDirection: 'row', alignItems: 'stretch', flex: 1 },
  statusLine: { width: 5 },
  cardContent: { paddingVertical: 14, paddingLeft: 14, flex: 1 },
  taskName: { fontWeight: '700', marginBottom: 6, fontSize: 16 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusChip: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  deadlineText: { fontSize: 12 },
  cardActions: { flexDirection: 'row', alignItems: 'center', paddingRight: 8 },

  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 60, opacity: 0.8 },
  fab: { position: "absolute", margin: 24, right: 0, bottom: 0, borderRadius: 18, elevation: 4 },
});