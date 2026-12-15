// src/screens/profile/components/ProfileEditor.tsx
// Edits one field at a time inside an EditSheet: the name (users table)
// or a surf profile field (profiles table).

import React, { useEffect, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { HeightInput, UnitToggle, WeightInput } from '../../../ui';
import { saveProfile, Profile } from '../../../services/profile';
import { updateName, User } from '../../../services/user';
import { heightToCm, weightToKg } from '../../../utils/units';
import { formatHeight, formatSkill, kgToLb } from '../../../utils/profile';
import EditSheet from './EditSheet';

export type EditableField = 'name' | 'height' | 'weight' | 'skill' | 'region';

const TITLES: Record<EditableField, string> = {
  name: 'Edit name',
  height: 'Edit height',
  weight: 'Edit weight',
  skill: 'Edit skill level',
  region: 'Edit region',
};

const SKILL_OPTIONS = ['Beginner', 'Intermediate', 'Expert'];

interface ProfileEditorProps {
  field: EditableField | null; // null = sheet closed
  user: User;
  profile: Profile;
  token: string;
  onClose: () => void;
  onSaved: () => void;
}

export default function ProfileEditor({
  field,
  user,
  profile,
  token,
  onClose,
  onSaved,
}: ProfileEditorProps) {
  const [name, setName] = useState('');
  const [height, setHeight] = useState('');
  const [heightUnit, setHeightUnit] = useState<'ft' | 'cm'>('ft');
  const [weight, setWeight] = useState('');
  const [weightUnit, setWeightUnit] = useState<'lb' | 'kg'>('lb');
  const [skill, setSkill] = useState('');
  const [region, setRegion] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Every time a sheet opens, start from the saved values
  useEffect(() => {
    if (field === null) return;
    setName(user.name);
    setHeight(formatHeight(profile.heightCm).primary);
    setHeightUnit('ft');
    setWeight(String(kgToLb(profile.weightKg)));
    setWeightUnit('lb');
    setSkill(formatSkill(profile.skill));
    setRegion(profile.region);
    setError(null);
  }, [field, user, profile]);

  const canSave =
    field === 'name'
      ? name.trim() !== ''
      : field === 'height'
        ? height.trim() !== ''
        : field === 'weight'
          ? weight.trim() !== ''
          : field === 'skill'
            ? skill !== ''
            : region.trim() !== '';

  const handleSave = async () => {
    if (field === null) return;

    // Each branch validates, then sets `save` to the API call to run
    let save: () => Promise<unknown>;

    if (field === 'name') {
      const trimmed = name.trim();
      if (trimmed === '' || trimmed.length > 50) {
        setError('Enter a name (50 characters or fewer).');
        return;
      }
      save = () => updateName(token, trimmed);
    } else {
      // Start from the saved profile and change only the field being edited
      const updated: Profile = { ...profile };

      if (field === 'height') {
        const cm = heightToCm(height, heightUnit);
        if (cm === null || cm < 100 || cm > 250) {
          setError('Check your height.');
          return;
        }
        updated.heightCm = cm;
      } else if (field === 'weight') {
        const kg = weightToKg(weight, weightUnit);
        if (kg === null || kg < 30 || kg > 250) {
          setError('Check your weight.');
          return;
        }
        updated.weightKg = kg;
      } else if (field === 'skill') {
        updated.skill = skill.toLowerCase() as Profile['skill']; // "Beginner" -> "beginner"
      } else {
        const trimmed = region.trim();
        if (trimmed === '' || trimmed.length > 100) {
          setError('Enter your region (100 characters or fewer).');
          return;
        }
        updated.region = trimmed;
      }

      save = () => saveProfile(token, updated);
    }

    setError(null);
    setSaving(true);
    try {
      await save();
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <EditSheet
      visible={field !== null}
      title={field ? TITLES[field] : ''}
      onClose={onClose}
      onSave={handleSave}
      saving={saving}
      canSave={canSave}
      error={error}
    >
      {field === 'name' && (
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="What should we call you?"
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={50}
          style={styles.input}
        />
      )}

      {field === 'height' && (
        <HeightInput
          value={height}
          onChange={setHeight}
          unit={heightUnit}
          onUnitChange={setHeightUnit}
        />
      )}

      {field === 'weight' && (
        <WeightInput
          value={weight}
          onChange={setWeight}
          unit={weightUnit}
          onUnitChange={setWeightUnit}
        />
      )}

      {field === 'skill' && (
        <UnitToggle options={SKILL_OPTIONS} value={skill} onChange={setSkill} />
      )}

      {field === 'region' && (
        <TextInput
          value={region}
          onChangeText={setRegion}
          placeholder="Oceanside, CA"
          placeholderTextColor={colors.textSecondary}
          maxLength={100}
          style={styles.input}
        />
      )}
    </EditSheet>
  );
}

const styles = StyleSheet.create({
  input: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 20,
    fontFamily: fonts.text,
    color: colors.textPrimary,
    marginBottom: 16,
  },
});