import { API_URL } from '../config/api';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import BrandLogo from '../components/BrandLogo';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function EsqueciSenhaScreen() {
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(false);

  const solicitarLink = async () => {
    setErro('');
    setSucesso('');
    const emailFormatado = email.trim().toLowerCase();

    if (!emailFormatado) {
      setErro('Informe seu e-mail.');
      return;
    }

    try {
      setCarregando(true);
      const resposta = await fetch(`${API_URL}/usuarios/solicitar-redefinicao-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailFormatado }),
      });
      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setErro(dados.erro || 'Não foi possível solicitar a redefinição.');
        return;
      }

      setSucesso(dados.mensagem || 'Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha.');
    } catch (error) {
      console.error('Erro ao solicitar redefinição de senha:', error);
      setErro('Falha ao conectar com o servidor.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <Image source={require('../assets/images/paginas.png')} style={styles.backgroundImage} resizeMode="cover" />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView style={styles.safeArea} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <View style={styles.content}>
              <BrandLogo size={88} />
              <Text style={styles.title}>RECUPERAR SENHA</Text>
              <View style={styles.divider} />
              <Text style={styles.description}>
                Informe o e-mail da sua conta. Se ele estiver cadastrado, enviaremos um link para criar outra senha.
              </Text>

              <TextInput
                style={styles.input}
                placeholder="E-mail"
                placeholderTextColor="#7C73A8"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
                editable={!carregando}
              />

              {erro ? <Text style={styles.errorText}>{erro}</Text> : null}
              {sucesso ? <Text style={styles.successText}>{sucesso}</Text> : null}

              <TouchableOpacity style={styles.button} onPress={solicitarLink} disabled={carregando}>
                <LinearGradient colors={['#4A61D8', '#303E8F']} style={styles.buttonGradient} pointerEvents="none" />
                {carregando ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>ENVIAR LINK</Text>}
              </TouchableOpacity>

              <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/login')}>
                <Text style={styles.backText}>Voltar ao login</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0914' },
  safeArea: { flex: 1 },
  backgroundImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: '6%', paddingVertical: 30 },
  content: { width: '100%', maxWidth: 380, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '900', color: '#FFFFFF', letterSpacing: 1, textAlign: 'center' },
  divider: { height: 3, width: 140, backgroundColor: '#FFFFFF', opacity: 0.7, marginTop: 10, marginBottom: 20, borderRadius: 2 },
  description: { color: '#FFFFFF', fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: 24 },
  input: { width: '100%', height: 55, borderWidth: 2.5, borderColor: '#FFFFFF', borderRadius: 30, paddingHorizontal: 22, marginBottom: 14, color: '#261D4C', backgroundColor: 'rgba(255, 255, 255, 0.9)', fontSize: 16 },
  errorText: { color: '#FFB4B4', fontSize: 14, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  successText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  button: { backgroundColor: '#4A61D8', width: '80%', maxWidth: 280, paddingVertical: 16, borderRadius: 30, borderWidth: 3, borderColor: '#BFA0FC', overflow: 'hidden', alignItems: 'center', marginTop: 8, elevation: 6 },
  buttonGradient: { ...StyleSheet.absoluteFillObject, top: 3, left: 3, right: 3, bottom: 3, borderRadius: 27 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  backButton: { marginTop: 18, padding: 8 },
  backText: { color: '#FFFFFF', fontSize: 15, textDecorationLine: 'underline' },
});
