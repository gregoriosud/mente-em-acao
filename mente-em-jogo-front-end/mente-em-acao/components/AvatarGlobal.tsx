import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { API_URL } from '../config/api';

type ContaUsuario = { nome?: string; foto?: string | null };

export default function AvatarGlobal() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const [conta, setConta] = useState<ContaUsuario | null>(null);

  useEffect(() => {
    let ativo = true;

    const carregarConta = async () => {
      try {
        const [logado, dados] = await Promise.all([
          AsyncStorage.getItem('@is_logged'),
          AsyncStorage.getItem('@conta_usuario'),
        ]);
        if (!ativo) return;
        setConta(logado === 'true' && dados ? JSON.parse(dados) : null);
      } catch {
        if (ativo) setConta(null);
      }
    };

    carregarConta();
    return () => { ativo = false; };
  }, [pathname]);

  if (!conta) return null;

  const foto = conta.foto
    ? /^https?:\/\//i.test(conta.foto)
      ? conta.foto
      : `${API_URL}/uploads/${encodeURIComponent(conta.foto)}`
    : null;

  return (
    <View pointerEvents="none" style={[styles.container, { top: insets.top + 8 }]}>
      {foto ? (
        <Image source={{ uri: foto }} style={styles.avatar} accessibilityLabel="Foto de perfil" />
      ) : (
        <View style={[styles.avatar, styles.fallback]}>
          <Text style={styles.initial}>{conta.nome?.trim().charAt(0).toUpperCase() || '?'}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 16,
    zIndex: 1000,
    elevation: 20,
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#4A61D8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  avatar: { width: '100%', height: '100%', borderRadius: 23 },
  fallback: { alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
});
