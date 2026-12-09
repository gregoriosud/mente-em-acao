import { API_URL } from '../config/api';
import React, { useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin, isSuccessResponse } from '@react-native-google-signin/google-signin';
import GoogleWebSignInButton from '../components/GoogleWebSignInButton';
import BrandLogo from '../components/BrandLogo';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  StatusBar, 
  Image, 
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  Dimensions,
  ActivityIndicator
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const responsiveFontSize = (size: number) => Math.round(size * (SCREEN_WIDTH / 380));
const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
  '771126924208-3p9nlp8d0bd3oc8mra7c9bcrh927afng.apps.googleusercontent.com';

if (Platform.OS !== 'web') {
  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    offlineAccess: true,
  });
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [codigo, setCodigo] = useState('');
  const [codigoRequerido, setCodigoRequerido] = useState(false);
  const [campoAtivo, setCampoAtivo] = useState('');
  const [erroMsg, setErroMsg] = useState('');
  const [carregando, setCarregando] = useState(false);

  useFocusEffect(
    useCallback(() => { 
      setEmail(''); 
      setSenha(''); 
      setChallengeToken('');
      setCodigo('');
      setCodigoRequerido(false);
      setErroMsg(''); 
      setCarregando(false);
    }, [])
  );

  const fazerLogin = async () => {
    setErroMsg(''); 
    
    const emailDigitado = email.trim().toLowerCase();
    const senhaDigitada = senha.trim();
    
    if (!emailDigitado || !senhaDigitada) { 
      setErroMsg('Preencha seu e-mail e senha.'); 
      return; 
    }
    
    try {
      setCarregando(true);

      // Chamada HTTP para o Backend Node.js
      const resposta = await fetch(`${API_URL}/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: emailDigitado,
          senha: senhaDigitada,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        setErroMsg(dados.erro || 'E-mail ou senha inválidos!');
        setCarregando(false);
        return;
      }

      if (!dados.codigoEnviado || typeof dados.challengeToken !== 'string') {
        setErroMsg('O servidor não confirmou o envio do código de acesso.');
        setCarregando(false);
        return;
      }

      setChallengeToken(dados.challengeToken);
      setCodigoRequerido(true);
      setSenha('');
      setErroMsg('');
      setCarregando(false);
    } catch (error) { 
      console.error('Erro na conexão com o servidor:', error);
      setErroMsg('Falha ao conectar com o servidor backend.'); 
      setCarregando(false);
    }
  };

  const verificarCodigoLogin = async () => {
    setErroMsg('');
    if (!/^\d{6}$/.test(codigo)) {
      setErroMsg('Digite o código de seis dígitos enviado por e-mail.');
      return;
    }

    try {
      setCarregando(true);
      const resposta = await fetch(`${API_URL}/usuarios/verificar-codigo-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeToken, codigo }),
      });
      const dados = await resposta.json();

      if (!resposta.ok) {
        setErroMsg(dados.erro || 'Não foi possível validar o código.');
        setCarregando(false);
        return;
      }
      if (!dados.token || !dados.usuario) {
        setErroMsg('A resposta do servidor não contém os dados de sessão esperados.');
        setCarregando(false);
        return;
      }

      // Salva o Token JWT e a conta do Usuário no dispositivo
      await AsyncStorage.setItem('@token_jwt', dados.token);
      await AsyncStorage.setItem('@conta_usuario', JSON.stringify(dados.usuario));
      await AsyncStorage.setItem('@is_logged', 'true'); 

      setCarregando(false);
      
      // Redireciona para a tela do Dashboard
      router.push({ pathname: '/dashboard', params: { atualiza: Date.now() } });

    } catch (error) { 
      console.error('Erro ao verificar o código de login:', error);
      setErroMsg('Falha ao verificar o código. Tente novamente.'); 
      setCarregando(false);
    }
  };

  const voltarParaLogin = () => {
    setCodigoRequerido(false);
    setChallengeToken('');
    setCodigo('');
    setErroMsg('');
  };

  const autenticarTokenGoogle = async (idToken: string) => {
    const resposta = await fetch(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Não foi possível entrar com Google.');
    }
    if (!dados.token || !dados.usuario) {
      throw new Error('A resposta do servidor não contém os dados de sessão esperados.');
    }

    await AsyncStorage.setItem('@token_jwt', dados.token);
    await AsyncStorage.setItem('@conta_usuario', JSON.stringify(dados.usuario));
    await AsyncStorage.setItem('@is_logged', 'true');
    router.push({ pathname: '/dashboard', params: { atualiza: Date.now() } });
  };

  const fazerLoginComGoogleWeb = async (idToken: string) => {
    setErroMsg('');
    setCarregando(true);
    try {
      await autenticarTokenGoogle(idToken);
    } catch (error) {
      console.error('Erro no login Google web:', error);
      setErroMsg(error instanceof Error ? error.message : 'Falha ao conectar com o servidor.');
    } finally {
      setCarregando(false);
    }
  };

  const fazerLoginComGoogle = async () => {
    setErroMsg('');

    if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
      setErroMsg('Esta opção de login só está disponível no navegador ou no app Android/iOS.');
      return;
    }

    try {
      setCarregando(true);
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      const resultadoGoogle = await GoogleSignin.signIn();
      if (!isSuccessResponse(resultadoGoogle)) return;

      const idToken = resultadoGoogle.data.idToken;
      if (!idToken) {
        setErroMsg('O Google não retornou um token. Confira o cliente OAuth Web.');
        return;
      }

      await autenticarTokenGoogle(idToken);
    } catch (error) {
      console.error('Erro no login com Google:', error);
      const detalheErro = error instanceof Error ? error.message : String(error);
      setErroMsg(
        /native module|RNGoogleSignIn|TurboModule/i.test(detalheErro)
          ? 'O módulo nativo do Google não foi carregado. Abra um build de desenvolvimento do app, não o Expo Go.'
          : detalheErro || 'Falha no login com Google. Confira as credenciais e a conexão com o servidor.',
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Imagem de fundo unificada */}
      <Image 
        source={require('../assets/images/paginas.png')} 
        style={styles.backgroundImage} 
        resizeMode="cover"
      />
      <LinearGradient
        colors={['rgba(48, 62, 143, 0.55)', 'rgba(74, 97, 216, 0.42)', 'rgba(224, 109, 83, 0.52)']}
        locations={[0, 0.55, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          style={{ flex: 1 }} 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent} 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              
              {/* Cabeçalho */}
              <View style={styles.header}>
                <BrandLogo size={88} />
                <Text style={styles.title}>BEM-VINDO</Text>
                <View style={styles.linhaSutil} />
              </View>

              {/* Formulário */}
              <View style={styles.form}>
                {codigoRequerido ? (
                  <>
                    <Text style={styles.codigoInfo}>
                      Enviamos um código de 6 dígitos para {email}.
                    </Text>
                    <TextInput
                      style={[styles.input, campoAtivo === 'codigo' && styles.inputAtivo]}
                      placeholder="Código de acesso"
                      placeholderTextColor="#7C73A8"
                      keyboardType="number-pad"
                      maxLength={6}
                      value={codigo}
                      onChangeText={(valor) => setCodigo(valor.replace(/\D/g, '').slice(0, 6))}
                      onFocus={() => setCampoAtivo('codigo')}
                      onBlur={() => setCampoAtivo('')}
                      accessibilityLabel="Código de acesso de seis dígitos"
                    />
                  </>
                ) : (
                  <>
                    <TextInput 
                      style={[styles.input, campoAtivo === 'email' && styles.inputAtivo]} 
                      placeholder="E-mail" 
                      placeholderTextColor="#7C73A8" 
                      keyboardType="email-address" 
                      autoCapitalize="none" 
                      value={email} 
                      onChangeText={setEmail} 
                      onFocus={() => setCampoAtivo('email')} 
                      onBlur={() => setCampoAtivo('')} 
                    />
                    
                    <TextInput 
                      style={[styles.input, campoAtivo === 'senha' && styles.inputAtivo]} 
                      placeholder="Senha" 
                      placeholderTextColor="#7C73A8" 
                      secureTextEntry 
                      value={senha} 
                      onChangeText={setSenha} 
                      onFocus={() => setCampoAtivo('senha')} 
                      onBlur={() => setCampoAtivo('')} 
                    />
                  </>
                )}
                
                {erroMsg !== '' && (
                  <Text style={styles.errorText}>{erroMsg}</Text>
                )}

                <TouchableOpacity 
                  style={styles.button} 
                  activeOpacity={0.8}
                  onPress={codigoRequerido ? verificarCodigoLogin : fazerLogin}
                  disabled={carregando}
                >
                  <LinearGradient colors={['#4A61D8', '#303E8F']} style={styles.buttonGradient} pointerEvents="none" />
                  {carregando ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>
                      {codigoRequerido ? 'VERIFICAR CÓDIGO' : 'ENTRAR'}
                    </Text>
                  )}
                </TouchableOpacity>

                {codigoRequerido ? (
                  <TouchableOpacity
                    style={styles.forgotPassword}
                    activeOpacity={0.7}
                    onPress={voltarParaLogin}
                  >
                    <Text style={styles.forgotPasswordText}>Voltar para o login</Text>
                  </TouchableOpacity>
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles.forgotPassword}
                      activeOpacity={0.7}
                      onPress={() => router.push('/esqueci-senha')}
                    >
                      <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
                    </TouchableOpacity>

                    <View style={styles.divisorGoogle}>
                      <View style={styles.linhaDivisor} />
                      <Text style={styles.textoDivisor}>OU</Text>
                      <View style={styles.linhaDivisor} />
                    </View>

                    {Platform.OS === 'web' ? (
                      <GoogleWebSignInButton
                        onCredential={fazerLoginComGoogleWeb}
                        onError={setErroMsg}
                        disabled={carregando}
                      />
                    ) : (
                      <TouchableOpacity
                        style={styles.googleButton}
                        activeOpacity={0.8}
                        onPress={fazerLoginComGoogle}
                        disabled={carregando}
                        accessibilityRole="button"
                        accessibilityLabel="Entrar com Google"
                      >
                        {carregando ? (
                          <ActivityIndicator color="#4285F4" />
                        ) : (
                          <>
                            <Text style={styles.googleMark}>G</Text>
                            <Text style={styles.googleButtonText}>Continuar com Google</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    )}
                  </>
                )}
                
                {!codigoRequerido && (
                  <View style={styles.registerContainer}>
                    <Text style={styles.registerText}>Não tem uma conta?</Text>
                    <TouchableOpacity onPress={() => router.push('/cadastro')}>
                      <Text style={styles.registerLink}>Cadastre-se</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity 
                  style={styles.btnVoltar} 
                  activeOpacity={0.7}
                  onPress={() => router.back()}
                >
                  <Text style={styles.btnVoltarText}>Voltar</Text>
                </TouchableOpacity>
              </View>

            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#0B0914',
  }, 
  safeArea: {
    flex: 1,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: '6%',
    paddingVertical: 30,
  }, 
  content: { 
    width: '100%', 
    maxWidth: 380, 
    alignItems: 'center',
  }, 
  header: { 
    width: '100%', 
    alignItems: 'center',
    marginBottom: 26,
  }, 
  title: { 
    fontSize: Math.min(responsiveFontSize(30), 34), 
    fontWeight: '900', 
    color: '#FFFFFF', 
    letterSpacing: 1.5, 
    textAlign: 'center', 
    textShadowColor: 'rgba(0, 0, 0, 0.25)', 
    textShadowOffset: { width: 0, height: 2 }, 
    textShadowRadius: 8,
  }, 
  linhaSutil: { 
    height: 3, 
    width: 140, 
    backgroundColor: '#FFFFFF', 
    opacity: 0.7, 
    marginTop: 10,
    borderRadius: 2,
  }, 
  form: { 
    width: '100%', 
    alignItems: 'center',
    padding: 18,
    borderRadius: 26,
    borderWidth: 2.5,
    borderColor: '#BFA0FC',
    backgroundColor: 'rgba(38, 29, 76, 0.48)',
  }, 
  input: { 
    width: '100%', 
    height: 55, 
    borderWidth: 2.5,
    borderColor: '#FFFFFF', 
    borderRadius: 30, 
    paddingHorizontal: 22, 
    marginBottom: 14, 
    color: '#261D4C', 
    backgroundColor: 'rgba(255, 255, 255, 0.88)', 
    fontSize: 16,
    fontWeight: '600',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  }, 
  inputAtivo: { 
    borderColor: '#4A61D8', 
    borderWidth: 3,
    backgroundColor: '#FFFFFF', 
  }, 
  codigoInfo: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    marginBottom: 14,
    textAlign: 'center',
  },
  errorText: { 
    color: '#FF6B6B', 
    fontSize: 14, 
    fontWeight: 'bold', 
    marginBottom: 12, 
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  }, 
  button: { 
    backgroundColor: '#4A61D8', 
    borderWidth: 3,
    borderColor: '#BFA0FC',
    overflow: 'hidden',
    width: '80%', 
    maxWidth: 280,
    paddingVertical: 16, 
    borderRadius: 30, 
    alignItems: 'center', 
    marginTop: 10, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.25, 
    shadowRadius: 5, 
    elevation: 8,
  }, 
  buttonGradient: {
    ...StyleSheet.absoluteFillObject,
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 27,
  },
  buttonText: { 
    color: '#FFFFFF', 
    fontSize: Math.min(responsiveFontSize(16), 18), 
    fontWeight: 'bold', 
    letterSpacing: 1,
  }, 
  forgotPassword: {
    marginTop: 12,
    padding: 6,
  },
  forgotPasswordText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  divisorGoogle: {
    width: '80%',
    maxWidth: 280,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 4,
  },
  linhaDivisor: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.65)',
  },
  textoDivisor: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginHorizontal: 12,
  },
  googleButton: {
    width: '80%',
    maxWidth: 280,
    minHeight: 52,
    marginTop: 12,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  googleMark: {
    color: '#4285F4',
    fontSize: 21,
    fontWeight: '900',
    marginRight: 12,
  },
  googleButtonText: {
    color: '#333333',
    fontSize: 15,
    fontWeight: '600',
  },
  registerContainer: { 
    flexDirection: 'row', 
    marginTop: 20, 
    alignItems: 'center', 
    justifyContent: 'center',
  }, 
  registerText: { 
    color: '#FFFFFF', 
    fontSize: 15,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  }, 
  registerLink: { 
    color: '#FFFFFF', 
    fontSize: 15, 
    fontWeight: 'bold', 
    marginLeft: 6, 
    textDecorationLine: 'underline',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  }, 
  btnVoltar: { 
    marginTop: 16, 
    padding: 8,
  }, 
  btnVoltarText: { 
    color: '#FFFFFF', 
    fontSize: 15, 
    textDecorationLine: 'underline',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
