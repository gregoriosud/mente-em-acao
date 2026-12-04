import React from 'react';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar, 
  Image,
  Dimensions
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
// Calcula o tamanho da fonte proporcional à largura do aparelho
const responsiveTitle = Math.min(Math.max(SCREEN_WIDTH * 0.082, 24), 36);

export default function HomeTabScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Gradiente de fundo base */}
      <LinearGradient
        colors={['#927BE9', '#BFA0FC', '#D7C2FF']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Imagem de fundo */}
      <Image
        source={require('../assets/images/inicial.1.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          
          {/* Bloco de Texto */}
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text style={[styles.title, { fontSize: responsiveTitle }]}>
                MENTE <Text style={styles.titleSmall}>EM</Text> JOGO
              </Text>
            </View>
            
            <View style={styles.linhaSutil} />
            
            <Text style={styles.subtitle}>
              Desafios diários para{'\n'}pensar, sentir e criar.
            </Text>
          </View>

          {/* Botão */}
          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.8}
            onPress={() => router.push('/dashboard')}
          >
            <Text style={styles.buttonText}>Começar</Text>
          </TouchableOpacity>

        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  content: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    width: '100%',
    marginBottom: 40,
  },
  titleContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.2,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    textAlign: 'center',
  },
  titleSmall: {
    fontWeight: '700',
    opacity: 0.9,
  },
  linhaSutil: {
    height: 2.5,
    width: '55%',
    maxWidth: 220,
    backgroundColor: '#FFFFFF',
    opacity: 0.5,
    marginTop: 14,
    marginBottom: 16,
    borderRadius: 2,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 25,
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    paddingHorizontal: 15,
  },
  button: {
    backgroundColor: '#4E6AF3',
    paddingVertical: 16,
    width: '75%',
    maxWidth: 260,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});