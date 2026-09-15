import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet, View } from 'react-native';
import { useFonts, SedgwickAve_400Regular } from '@expo-google-fonts/sedgwick-ave';
import { SedgwickAveDisplay_400Regular } from '@expo-google-fonts/sedgwick-ave-display';
import OnboardingScreen from './src/screens/onboarding/OnboardingScreen';

export default function App() {
  const [fontsLoaded] = useFonts({
    SedgwickAve_400Regular,
    SedgwickAveDisplay_400Regular,
  });

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <OnboardingScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
