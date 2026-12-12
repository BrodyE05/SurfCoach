import { useFonts as useSedgwickAveDisplay, SedgwickAveDisplay_400Regular } from '@expo-google-fonts/sedgwick-ave-display';
import { useFonts as useSedgwickAve, SedgwickAve_400Regular } from '@expo-google-fonts/sedgwick-ave';
import { useFonts as useNunito, Nunito_400Regular, Nunito_700Bold } from '@expo-google-fonts/nunito';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { UserProfileProvider } from './src/context/UserProfileContext';
import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';

export default function App() {
  const [displayLoaded] = useSedgwickAveDisplay({ SedgwickAveDisplay_400Regular });
  const [bodyLoaded] = useSedgwickAve({ SedgwickAve_400Regular });
  const [textLoaded] = useNunito({ Nunito_400Regular, Nunito_700Bold });

  if (!displayLoaded || !bodyLoaded || !textLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
    <AuthProvider>
      <UserProfileProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </UserProfileProvider>
    </AuthProvider>
  </SafeAreaProvider>
  );
}
