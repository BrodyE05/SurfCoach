import { useFonts as useSedgwickAveDisplay, SedgwickAveDisplay_400Regular } from '@expo-google-fonts/sedgwick-ave-display';
import { useFonts as useSedgwickAve, SedgwickAve_400Regular } from '@expo-google-fonts/sedgwick-ave';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { UserProfileProvider } from './src/context/UserProfileContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  const [displayLoaded] = useSedgwickAveDisplay({ SedgwickAveDisplay_400Regular });
  const [bodyLoaded] = useSedgwickAve({ SedgwickAve_400Regular });

  if (!displayLoaded || !bodyLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <UserProfileProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </UserProfileProvider>
    </SafeAreaProvider>
  );
}
