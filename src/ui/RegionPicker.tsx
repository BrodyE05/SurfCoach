// Picks a region SurfCoach covers, by search or by the phone's location.

import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { lightColors as colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { getDeviceLocation } from '../utils/location';
import { findRegion, Region, regionForCoords, searchRegions } from '../utils/regions';

interface RegionPickerProps {
  value: string;
  onChange: (name: string) => void;
}

export default function RegionPicker({ value, onChange }: RegionPickerProps) {
  const [text, setText] = useState(value);
  const [listOpen, setListOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const emitted = useRef(value);

  // Keep the field in step when the parent sets a region, without wiping
  // keystrokes that have not been accepted yet.
  useEffect(() => {
    if (value !== emitted.current) {
      emitted.current = value;
      setText(value);
      setListOpen(false);
    }
  }, [value]);

  const emit = (name: string) => {
    emitted.current = name;
    onChange(name);
  };

  const onType = (next: string) => {
    setText(next);
    setListOpen(true);
    setMessage(null);
    const match = findRegion(next);
    emit(match ? match.name : '');
  };

  const select = (region: Region) => {
    setText(region.name);
    setListOpen(false);
    setMessage(null);
    emit(region.name);
  };

  const onLocate = async () => {
    setLocating(true);
    setMessage(null);
    const result = await getDeviceLocation();
    setLocating(false);

    if (result.status === 'denied') {
      Alert.alert(
        'Location is off',
        "Allow location access for SurfCoach in your phone's settings to find your region.",
        [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }

    if (result.status === 'unavailable') {
      setMessage("We couldn't read your location. Try again.");
      return;
    }

    const region = regionForCoords(result.coords);
    if (!region) {
      setMessage(
        "SurfCoach doesn't cover your area yet. Southern California is the only region for now.",
      );
      return;
    }
    select(region);
  };

  const matches = searchRegions(text).slice(0, 5);
  const showList = listOpen && findRegion(text) === null && matches.length > 0;

  return (
    <View style={styles.wrap}>
      <TextInput
        value={text}
        onChangeText={onType}
        onFocus={() => setListOpen(true)}
        placeholder="Southern California"
        placeholderTextColor={colors.textSecondary}
        autoCorrect={false}
        style={styles.input}
      />

      {showList &&
        matches.map((region) => (
          <TouchableOpacity
            key={region.id}
            style={styles.row}
            onPress={() => select(region)}
            activeOpacity={0.7}
          >
            <Text style={styles.rowText}>{region.name}</Text>
          </TouchableOpacity>
        ))}

      <TouchableOpacity
        style={styles.locate}
        onPress={onLocate}
        disabled={locating}
        activeOpacity={0.8}
      >
        {locating ? (
          <ActivityIndicator color={colors.accent} />
        ) : (
          <Ionicons name="navigate-outline" size={18} color={colors.accent} />
        )}
        <Text style={styles.locateText}>Use my location</Text>
      </TouchableOpacity>

      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 24 },
  input: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 16,
    fontFamily: fonts.text,
    color: colors.textPrimary,
  },
  row: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    marginTop: 8,
  },
  rowText: {
    fontFamily: fonts.textBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  locate: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  locateText: {
    fontFamily: fonts.textBold,
    fontSize: 16,
    color: colors.accent,
  },
  message: {
    fontFamily: fonts.text,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    marginTop: 12,
  },
});
