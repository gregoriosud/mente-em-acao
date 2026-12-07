import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

type BrandLogoProps = {
  size?: number;
};

export default function BrandLogo({ size = 64 }: BrandLogoProps) {
  const radius = Math.round(size * 0.18);

  return (
    <View
      accessible
      accessibilityLabel="Mente em Ação"
      style={[styles.shadow, { width: size, height: size, borderRadius: radius }]}
    >
      <View style={[styles.clip, { borderRadius: radius }]}>
        <Image
          source={require('../assets/images/logo-mente-em-acao.png')}
          style={styles.image}
          resizeMode="cover"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    backgroundColor: '#F6F2EC',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.9)',
    shadowColor: '#211A46',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 5,
  },
  clip: { flex: 1, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
});
