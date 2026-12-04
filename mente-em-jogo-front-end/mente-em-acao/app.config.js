const appJson = require('./app.json');

const googleSignInPlugin = '@react-native-google-signin/google-signin/app.plugin.js';
const googleIosUrlScheme =
  process.env.GOOGLE_IOS_URL_SCHEME ||
  'com.googleusercontent.apps.CONFIGURAR_COM_CLIENTE_IOS';
const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.3:3000';

module.exports = {
  ...appJson.expo,
  plugins: [
    ...appJson.expo.plugins.filter(
      (plugin) => !Array.isArray(plugin) || plugin[0] !== googleSignInPlugin,
    ),
    [googleSignInPlugin, { iosUrlScheme: googleIosUrlScheme }],
    [
      'expo-build-properties',
      { android: { usesCleartextTraffic: apiUrl.startsWith('http://') } },
    ],
  ],
};
