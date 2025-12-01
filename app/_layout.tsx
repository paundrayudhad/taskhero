// taskhero/app/_layout.tsx
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "@/hooks/use-color-scheme"; // Hook deteksi tema
import {
  PaperProvider,
  MD3LightTheme,
  MD3DarkTheme,
} from "react-native-paper";

// 🌞 TEMA TERANG (Fresh Blue & White)
const LightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#5B73E8', 
    onPrimary: '#FFFFFF',
    secondary: '#00C853',
    background: '#F4F7FA', // Abu kebiruan cerah
    surface: '#FFFFFF',    // Kartu putih
    surfaceVariant: '#E1E2EC',
    onSurface: '#1A1B1F',  // Teks hitam pekat
    onSurfaceVariant: '#44474F', // Teks abu tua
    outline: '#E0E0E0',
    error: '#BA1A1A',
  },
};

// 🌙 TEMA GELAP (Deep Blue & Dark Grey)
const DarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#BAC3FF', // Biru muda agar kontras di gelap
    onPrimary: '#182C83',
    secondary: '#69DB85',
    background: '#121212', // Hitam pekat (AMOLED friendly)
    surface: '#1E1E1E',    // Abu gelap untuk kartu
    surfaceVariant: '#44474F',
    onSurface: '#E3E2E6',  // Teks putih gading
    onSurfaceVariant: '#C4C6CF', // Teks abu muda
    outline: '#8E9099',
    error: '#FFB4AB',
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme(); // Deteksi setting HP (dark/light)
  
  // Pilih tema berdasarkan setting HP
  const theme = colorScheme === 'dark' ? DarkTheme : LightTheme;

  return (
    <PaperProvider theme={theme}>
      {/* StatusBar ikut berubah (putih di dark mode, hitam di light mode) */}
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen 
          name="(modals)/add-task" 
          options={{ presentation: 'modal' }} 
        />
        <Stack.Screen 
          name="(modals)/task-detail" 
          options={{ presentation: 'modal' }} 
        />
      </Stack>
    </PaperProvider>
  );
}