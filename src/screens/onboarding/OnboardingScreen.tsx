// src/screens/onboarding/OnboardingScreen.tsx
/* This is for using all of those building blocks like BackButton, ProgressBar, and Button 
and arranging the building blocks around the step content.*/
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { lightColors as colors } from '../../theme/colors';
import { Button, ProgressBar } from '../../ui';
import BackButton from './components/BackButton';
import HeightStep from './components/steps/HeightStep';
import WeightStep from './components/steps/WeightStep';
import SkillStep from './components/steps/SkillStep';
import LocationStep from './components/steps/LocationStep';
import { useAuth } from '../../context/AuthContext';
import { saveProfile, Profile } from '../../services/profile';
import { heightToCm, weightToKg } from '../../utils/units';
import { findRegion } from '../../utils/regions';
import { fonts } from '../../theme/typography'; 
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/RootNavigator';


const TOTAL_STEPS = 4;

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

export default function OnboardingScreen({ navigation }: Props) {
  const { session } = useAuth();
  const [step, setStep] = useState(1);

  const [height, setHeight] = useState('');
  const [heightUnit, setHeightUnit] = useState<'ft' | 'cm'>('ft');
  const [weight, setWeight] = useState('');
  const [weightUnit, setWeightUnit] = useState<'lb' | 'kg'>('lb');
  const [skill, setSkill] = useState('');
  const [region, setRegion] = useState('');

  // Saving state for the final step
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goBack = () => setStep((s) => Math.max(1, s - 1));

  // Last step only: convert units, save to the API, then enter the app
  const finish = async () => {
    const heightCm = heightToCm(height, heightUnit);
    const weightKg = weightToKg(weight, weightUnit);
    if (heightCm === null || weightKg === null || !session) {
      setError('Check your height and weight.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await saveProfile(session.token, {
        heightCm,
        weightKg,
        skill: skill.toLowerCase() as Profile['skill'], // "Beginner" -> "beginner"
        region: findRegion(region)?.name ?? region.trim(),
      });
      // .replace (not .push) swaps Onboarding OUT of the stack entirely,
      // so the back gesture can never return to it once complete.
      navigation.replace('MainTabs');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setSaving(false);
    }
  };

  // This will switch the onboarding process screen out because they should never return to that
  const goNext = () => {
    if (step === TOTAL_STEPS) {
      finish();
    } else {
      setStep((s) => s + 1);
    }
  };

  //Determines if the user can proceed to the next step
  const canContinue = [
    height.trim() !== '',
    weight.trim() !== '',
    skill !== '',
    findRegion(region) !== null,
  ][step - 1];

  //Displays the content for the current step which is height
  // Touchable lets the user tap out of the keyboard so it fixes the sticky keyboard issue
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <View style={styles.topBar}>
          {step > 1 && <BackButton onPress={goBack} />}
        </View>

        <ProgressBar total={TOTAL_STEPS} current={step} />

        {/* Displays the content for the current step */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && (
            <HeightStep
              value={height}
              onChange={setHeight}
              unit={heightUnit}
              onUnitChange={setHeightUnit}
            />
          )}

          {step === 2 && (
            <WeightStep
              value={weight}
              onChange={setWeight}
              unit={weightUnit}
              onUnitChange={setWeightUnit}
            />
          )}

          {step === 3 && <SkillStep value={skill} onChange={setSkill} />}
          
          {step === 4 && <LocationStep value={region} onChange={setRegion} />}
        </ScrollView>

        <View style={styles.bottomBar}>
          {error && <Text style={styles.error}>{error}</Text>}
          <Button
            label={step === TOTAL_STEPS ? 'Start Surfing →' : 'Continue'}
            onPress={goNext}
            disabled={!canContinue}
            loading={saving}
          />
        </View>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 8,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 16,
  },
  error: {
    fontFamily: fonts.text,
    fontSize: 14,
    color: colors.error,
    marginBottom: 12,
  },
});