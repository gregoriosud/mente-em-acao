import { API_URL } from '../config/api';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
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

export default function CadastroScreen() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [foto, setFoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [campoAtivo, setCampoAtivo] = useState('');
  
  const [mensagemErro, setMensagemErro] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [carregando, setCarregando] = useState(false);

  const escolherFoto = async () => {
    if (Platform.OS !== 'web') {
      const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissao.granted) {
        setMensagemErro('Permita o acesso às fotos para escolher uma imagem de perfil.');
        return;
      }
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setFoto(resultado.assets[0]);
      setMensagemErro('');
    }
  };

  const fazerCadastro = async () => {
    setMensagemErro('');
    setMensagemSucesso('');

    const nomeFormatado = nome.trim();
    const emailFormatado = email.trim().toLowerCase();
    const senhaFormatada = senha.trim();
    const confirmarSenhaFormatada = confirmarSenha.trim();

    if (!nomeFormatado || !emailFormatado || !senhaFormatada || !confirmarSenhaFormatada || !foto) { 
      setMensagemErro('Preencha todos os campos e escolha uma foto de perfil.'); 
      return; 
    }

    if (senhaFormatada !== confirmarSenhaFormatada) {
      setMensagemErro('As senhas não coincidem!');
      return;
    }

    try {
      setCarregando(true);

      const formulario = new FormData();
      formulario.append('nome', nomeFormatado);
      formulario.append('email', emailFormatado);
      formulario.append('senha', senhaFormatada);
      formulario.append('tipoUsuario', '2');

      if (Platform.OS === 'web' && foto.file) {
        formulario.append('foto', foto.file, foto.fileName || 'foto-perfil.jpg');
      } else {
        formulario.append('foto', {
          uri: foto.uri,
          name: foto.fileName || 'foto-perfil.jpg',
          type: foto.mimeType || 'image/jpeg',
        } as unknown as Blob);
      }

      const resposta = await fetch(`${API_URL}/usuarios`, {
        method: 'POST',
        body: formulario,
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        setMensagemErro(dados.erro || 'Erro ao realizar o cadastro.');
        setCarregando(false);
        return;
      }

      setMensagemSucesso('Conta criada com sucesso! 🎉');
      setCarregando(false);
      
      setTimeout(() => {
        router.replace('/login');
      }, 1200);

    } catch (error) { 
      console.error('Erro na conexão com o servidor:', error);
      setMensagemErro('Falha ao conectar com o servidor backend.'); 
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
                <Text style={styles.title}>CRIAR CONTA</Text>
                <View style={styles.linhaSutil} />
              </View>

              {/* Formulário com Fundo Branco Forte e Nitidez */}
              <View style={styles.form}>
                <TouchableOpacity style={styles.photoPicker} onPress={escolherFoto} activeOpacity={0.8}>
                  {foto ? (
                    <Image source={{ uri: foto.uri }} style={styles.photoPreview} />
                  ) : (
                    <View style={styles.photoPlaceholder}><Text style={styles.photoPlaceholderText}>+</Text></View>
                  )}
                  <Text style={styles.photoPickerText}>{foto ? 'TROCAR FOTO' : 'ADICIONAR FOTO DE PERFIL'}</Text>
                </TouchableOpacity>

                <TextInput 
                  style={[styles.input, campoAtivo === 'nome' && styles.inputAtivo]} 
                  placeholder="Seu Nome" 
                  placeholderTextColor="#7C73A8" 
                  value={nome} 
                  onChangeText={setNome} 
                  onFocus={() => setCampoAtivo('nome')} 
                  onBlur={() => setCampoAtivo('')} 
                />
                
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

                <TextInput 
                  style={[styles.input, campoAtivo === 'confirmarSenha' && styles.inputAtivo]} 
                  placeholder="Confirmar Senha" 
                  placeholderTextColor="#7C73A8" 
                  secureTextEntry 
                  value={confirmarSenha} 
                  onChangeText={setConfirmarSenha} 
                  onFocus={() => setCampoAtivo('confirmarSenha')} 
                  onBlur={() => setCampoAtivo('')} 
                />
                
                {mensagemErro !== '' && (
                  <Text style={styles.errorText}>{mensagemErro}</Text>
                )}
                
                {mensagemSucesso !== '' && (
                  <View style={styles.successContainer}>
                    <Text style={styles.successText}>{mensagemSucesso}</Text>
                  </View>
                )}

                <TouchableOpacity 
                  style={styles.button} 
                  activeOpacity={0.8}
                  onPress={fazerCadastro}
                  disabled={carregando}
                >
                  <LinearGradient colors={['#4A61D8', '#303E8F']} style={styles.buttonGradient} pointerEvents="none" />
                  {carregando ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>CADASTRAR</Text>
                  )}
                </TouchableOpacity>
                
                {/* Rodapé alinhado ao login */}
                <View style={styles.registerContainer}>
                  <Text style={styles.registerText}>Já tem uma conta?</Text>
                  <TouchableOpacity onPress={() => router.replace('/login')}>
                    <Text style={styles.registerLink}>Faça Login</Text>
                  </TouchableOpacity>
                </View>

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
    paddingVertical: 28,
  }, 
  content: { 
    width: '100%', 
    maxWidth: 380, 
    alignItems: 'center',
  }, 
  header: { 
    width: '100%', 
    alignItems: 'center',
    marginBottom: 22,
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
    height: 54, 
    borderWidth: 2.5,
    borderColor: '#FFFFFF', 
    borderRadius: 28, 
    paddingHorizontal: 20, 
    marginBottom: 12, 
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
  photoPicker: {
    alignItems: 'center',
    marginBottom: 16,
  },
  photoPreview: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  photoPlaceholder: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPlaceholderText: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '300',
    lineHeight: 48,
  },
  photoPickerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginTop: 8,
  },
  inputAtivo: { 
    borderColor: '#4A61D8', 
    borderWidth: 3,
    backgroundColor: '#FFFFFF', 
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
  successContainer: {
    backgroundColor: '#00C9A7',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
    elevation: 4,
  },
  successText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: 'bold', 
    textAlign: 'center',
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
    marginTop: 8, 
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
  registerContainer: { 
    flexDirection: 'row', 
    marginTop: 18, 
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
    marginTop: 14, 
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
