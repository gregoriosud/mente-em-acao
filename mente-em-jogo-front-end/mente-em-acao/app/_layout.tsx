import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AvatarGlobal from '../components/AvatarGlobal';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="login" />
        <Stack.Screen name="cadastro" />
        <Stack.Screen name="esqueci-senha" />
        <Stack.Screen name="redefinir-senha" />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
      <AvatarGlobal />
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
