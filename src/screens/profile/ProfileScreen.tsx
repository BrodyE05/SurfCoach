import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../ui';

export default function ProfileScreen() {
  const { signOut } = useAuth(); // used for the temp logout button
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Profile — coming soon</Text>
      <Button label="Log Out" onPress={signOut} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.text, fontSize: 18, color: colors.textSecondary },
});