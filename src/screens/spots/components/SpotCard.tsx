import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { Spot } from '../../../services/spots';

const formatDistance = (miles: number) =>
  miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`;

type Props = {
  spot: Spot;
  onPress: () => void;
};

// The collapsed tile in the list. Tapping it opens the full details popup.
export default function SpotCard({ spot, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.name}>{spot.name}</Text>
          <Text style={styles.breakType}>{spot.breakType}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      </View>

      <View style={styles.metaRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{spot.skillLevel.toUpperCase()}</Text>
        </View>
        <Text style={styles.distance}>{formatDistance(spot.distanceMiles)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
  },

  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  titleWrap: { flex: 1 },
  name: {
    fontFamily: fonts.body,
    fontSize: 22,
    lineHeight: 34,
    color: colors.textPrimary,
  },
  breakType: {
    fontFamily: fonts.text,
    fontSize: 14,
    color: colors.textSecondary,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  badge: {
    backgroundColor: colors.accentSurface,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: fonts.textBold,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.accent,
  },
  distance: {
    fontFamily: fonts.textBold,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
