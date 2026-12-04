import { Platform } from 'react-native';

// Na web local, use localhost para evitar depender de um IP de rede desatualizado.
// Em dispositivos físicos, configure EXPO_PUBLIC_API_URL com o IP LAN do computador.
const isLocalWeb =
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_URL = (
  isLocalWeb
    ? 'http://localhost:3000'
    : process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.3:3000'
).replace(/\/+$/, '');
