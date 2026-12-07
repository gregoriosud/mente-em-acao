import { API_URL } from '../config/api';
import React, { useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  StatusBar, 
  Image, 
  ScrollView,
  Dimensions
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import BrandLogo from '../components/BrandLogo';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const responsiveFontSize = (size: number) => Math.round(size * (SCREEN_WIDTH / 380));

export default function DashboardScreen() {
  const [nomeUsuario, setNomeUsuario] = useState('Visitante');
  const [energia, setEnergia] = useState(0);
  const [estaLogado, setEstaLogado] = useState(false);

  // Recarrega os dados e a energia sempre que a tela ganha foco (ao voltar de uma trilha/desafio)
  useFocusEffect(
    useCallback(() => {
      carregarDadosUsuario();
    }, [])
  );

  const carregarDadosUsuario = async () => {
    try {
      const logadoStatus = await AsyncStorage.getItem('@is_logged');

      if (logadoStatus === 'true') {
        setEstaLogado(true);
        const dadosSalvos = await AsyncStorage.getItem('@conta_usuario');

        if (dadosSalvos) {
          const conta = JSON.parse(dadosSalvos);
          setNomeUsuario(conta.nome || 'Jogador');

          // Pega o token JWT salvo no login para autenticar na API
          const token = await AsyncStorage.getItem('@token_jwt');
          
          if (token && conta.id) {
            try {
              // CORREÇÃO: Busca os dados atualizados diretamente do Backend (PostgreSQL)
              const resposta = await fetch(`${API_URL}/usuarios/${conta.id}`, {
                method: 'GET',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              });

              if (resposta.ok) {
                const dadosUsuarioServer = await resposta.json();
                
                // Atualiza a energia com o valor real que veio do banco de dados (coluna pontos/energia)
                const pontosDoBanco = dadosUsuarioServer.pontos ?? 0;
                setEnergia(pontosDoBanco);

                // Atualiza também os dados locais no AsyncStorage para manter sincronizado
                conta.pontos = pontosDoBanco;
                await AsyncStorage.setItem('@conta_usuario', JSON.stringify(conta));
              } else {
                // Fallback caso a API falhe: tenta ler os pontos salvos na conta local ou zera
                setEnergia(conta.pontos ?? 0);
              }
            } catch (apiError) {
              console.log('Erro ao conectar com a API, usando dados locais:', apiError);
              setEnergia(conta.pontos ?? 0);
            }
          } else {
            // Se não houver token, usa o valor da conta local ou 0 (removido o valor fixo 100)
            setEnergia(conta.pontos ?? 0);
          }
        }
      } else {
        // VISITANTE: Sempre zerado
        setEstaLogado(false);
        setNomeUsuario('Visitante');
        setEnergia(0);
      }
    } catch (error) {
      console.log('Erro ao carregar dados do usuário:', error);
    }
  };

  const fazerLogout = async () => {
    try {
      await AsyncStorage.setItem('@is_logged', 'false');
      await AsyncStorage.removeItem('@token_jwt');
      await AsyncStorage.removeItem('@conta_usuario');
      await AsyncStorage.removeItem('@energia_usuario');
      setNomeUsuario('Visitante');
      setEnergia(0);
      setEstaLogado(false);
      router.replace('/login');
    } catch (e) {
      console.log('Erro ao deslogar:', e);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <Image 
        source={require('../assets/images/paginas.png')} 
        style={styles.backgroundImage} 
        resizeMode="cover"
      />
      <SafeAreaView style={styles.safeArea}>
        {/* BOTÃO DE SAIR NO TOPO QUANDO LOGADO */}
        <View style={styles.topBar}>
          {estaLogado ? (
            <TouchableOpacity style={styles.btnSair} onPress={fazerLogout}>
              <Text style={styles.btnSairText}>Sair</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ height: 32 }} />
          )}
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.content}>
            {/* CABEÇALHO COM SAUDAÇÃO E ENERGIA */}
            <View style={styles.header}>
              <BrandLogo size={96} />
              <Text style={styles.saudacao}>Olá, {nomeUsuario}!</Text>
              <Text style={styles.subsaudacao}>Sua jornada te espera.</Text>

              <View style={styles.energiaPill}>
                <View style={styles.raioIconeContainer}>
                  <Text style={styles.raioIcone}>⚡</Text>
                </View>
                <Text style={styles.energiaTexto}>ENERGIA  {energia}</Text>
              </View>
            </View>

            {/* AS 3 TRILHAS */}
            <View style={styles.cardsContainer}>
              {/* TRILHA 1: TERAPÊUTICO */}
              <TouchableOpacity 
                style={styles.cardTrilha} 
                activeOpacity={0.85}
                onPress={() => router.push('/terapeutico')}
              >
                <Text style={styles.cardIcone}>🧘</Text>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitulo}>Terapêutico</Text>
                  <Text style={styles.cardDesc}>Relaxe e cuide da sua mente.</Text>
                </View>
              </TouchableOpacity>

              {/* TRILHA 2: LÓGICO */}
              <TouchableOpacity 
                style={styles.cardTrilha} 
                activeOpacity={0.85}
                onPress={() => router.push('/logico')}
              >
                <Text style={styles.cardIcone}>🧩</Text>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitulo}>Lógico</Text>
                  <Text style={styles.cardDesc}>Desafie seu raciocínio.</Text>
                </View>
              </TouchableOpacity>

              {/* TRILHA 3: LÚDICO */}
              <TouchableOpacity 
                style={styles.cardTrilha} 
                activeOpacity={0.85}
                onPress={() => router.push('/ludico')}
              >
                <Text style={styles.cardIcone}>🎨</Text>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitulo}>Lúdico</Text>
                  <Text style={styles.cardDesc}>Desperte sua criatividade.</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* BOTÃO DE FAZER LOGIN SE FOR VISITANTE */}
            {!estaLogado && (
              <TouchableOpacity 
                style={styles.btnLogin} 
                activeOpacity={0.8}
                onPress={() => router.push('/login')}
              >
                <LinearGradient colors={['#4A61D8', '#303E8F']} style={styles.buttonGradient} pointerEvents="none" />
                <Text style={styles.btnLoginText}>Fazer Login</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#9B74FF',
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
  topBar: {
    width: '100%',
    alignItems: 'flex-start',
    paddingHorizontal: '6%',
    paddingTop: 10,
    paddingBottom: 4,
  },
  btnSair: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.55)',
  },
  btnSairText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: '6%',
    paddingVertical: 18,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: '7%',
    width: '100%',
  },
  saudacao: {
    fontSize: Math.min(responsiveFontSize(28), 32),
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 4,
    textAlign: 'center',
  },
  subsaudacao: {
    fontSize: Math.min(responsiveFontSize(15), 16),
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 14,
  },
  energiaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 40, 99, 0.65)',
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  raioIconeContainer: {
    backgroundColor: '#FFD700',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  raioIcone: {
    fontSize: 13,
  },
  energiaTexto: {
    color: '#FFD700',
    fontSize: Math.min(responsiveFontSize(14), 15),
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  cardsContainer: {
    width: '100%',
    gap: 12,
    marginBottom: '7%',
  },
  cardTrilha: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(128, 90, 213, 0.65)',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: 'rgba(255, 215, 0, 0.75)',
    minHeight: 86,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 7,
  },
  cardIcone: {
    fontSize: 32,
    marginRight: 14,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitulo: {
    fontSize: Math.min(responsiveFontSize(18), 20),
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: Math.min(responsiveFontSize(13), 14),
    color: 'rgba(255, 255, 255, 0.9)',
  },
  btnLogin: {
    backgroundColor: '#4A61D8',
    borderWidth: 3,
    borderColor: '#FFD700',
    overflow: 'hidden',
    paddingVertical: 15,
    borderRadius: 28,
    width: '80%',
    maxWidth: 280,
    alignItems: 'center',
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
    borderRadius: 25,
  },
  btnLoginText: {
    color: '#FFFFFF',
    fontSize: Math.min(responsiveFontSize(16), 17),
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },
});
