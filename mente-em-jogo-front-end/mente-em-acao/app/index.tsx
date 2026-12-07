import React, { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BrandLogo from '../components/BrandLogo';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  StatusBar
} from 'react-native';

export default function HomeTabScreen() {
  const router = useRouter();
  const entrada = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.spring(entrada, { toValue: 1, friction: 7, tension: 45, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [entrada]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <LinearGradient
        colors={['#303E8F', '#4A61D8', '#7C67B9', '#E06D53']}
        locations={[0, 0.38, 0.72, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.content, {
          opacity: entrada,
          transform: [
            { translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
            { scale: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
          ],
        }]}>
          
          {/* Bloco de Texto */}
          <View style={styles.header}>
            <BrandLogo size={176} />
            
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
            <LinearGradient colors={['#4E6AF3', '#303E8F']} style={styles.buttonGradient} pointerEvents="none" />
            <Text style={styles.buttonText}>Começar</Text>
          </TouchableOpacity>

        </Animated.View>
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
    paddingHorizontal: 8,
    paddingVertical: 8,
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
    paddingVertical: 12,
    paddingHorizontal: 16,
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
    marginTop: 16,
  },
  button: {
    backgroundColor: '#4E6AF3',
    paddingVertical: 16,
    width: '75%',
    maxWidth: 260,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#FFEAA7',
    overflow: 'hidden',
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
    borderRadius: 27,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
