import React, { useRef } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { Spot } from '../../../services/spots';
import { Button } from '../../../ui';

const formatDistance = (miles: number) =>
  miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`;

type Props = {
  // The spot to show. Null hides the popup.
  spot: Spot | null;
  // True when the spot is harder than the user's saved skill level.
  aboveLevel: boolean;
  onClose: () => void;
};

export default function SpotDetailModal({ spot, aboveLevel, onClose }: Props) {
  const insets = useSafeAreaInsets();

  // Keep showing the last spot while the popup slides away, so it doesn't go blank.
  const lastSpot = useRef<Spot | null>(null);
  if (spot) lastSpot.current = spot;
  const shown = spot ?? lastSpot.current;

  return (
    <Modal visible={spot !== null} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={[
          styles.backdrop,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 },
        ]}
        onPress={onClose}
      >
        {/* Empty onPress so taps on the card don't close it */}
        <Pressable style={styles.sheet} onPress={() => {}}>
          {shown && (
            <>
              <View style={styles.headerRow}>
                <View style={styles.titleWrap}>
                  <Text style={styles.name}>{shown.name}</Text>
                  <Text style={styles.breakType}>{shown.breakType}</Text>
                </View>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onClose}
                  activeOpacity={0.7}
                  accessibilityLabel="Close"
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close" size={22} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{shown.skillLevel.toUpperCase()}</Text>
                </View>
                <Text style={styles.distance}>{formatDistance(shown.distanceMiles)} away</Text>
              </View>

              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
              >
                {aboveLevel && (
                  <Text style={styles.caution}>
                    This spot is above your skill level. Go with an experienced surfer and
                    check conditions first.
                  </Text>
                )}

                <Text style={styles.sectionLabel}>OVERVIEW</Text>
                <Text style={styles.sectionText}>{shown.description}</Text>

                <Text style={styles.sectionLabel}>HAZARDS & NOTES</Text>
                <Text style={styles.sectionText}>{shown.hazards}</Text>

                <Text style={styles.sectionLabel}>PARKING & ACCESS</Text>
                <Text style={styles.sectionText}>{shown.parking}</Text>
              </ScrollView>

              <View style={styles.footer}>
                <Button label="Done" onPress={onClose} />
              </View>
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  sheet: {
    maxHeight: '100%',
    backgroundColor: colors.surface,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },

  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  titleWrap: { flex: 1 },
  name: {
    fontFamily: fonts.body,
    fontSize: 30,
    lineHeight: 46,
    color: colors.textPrimary,
  },
  breakType: {
    fontFamily: fonts.text,
    fontSize: 16,
    color: colors.textSecondary,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  badge: {
    backgroundColor: colors.accentSurface,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: {
    fontFamily: fonts.textBold,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.accent,
  },
  distance: {
    fontFamily: fonts.textBold,
    fontSize: 15,
    color: colors.textSecondary,
  },

  scroll: { marginTop: 14, flexShrink: 1 },
  scrollContent: {
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  caution: {
    fontFamily: fonts.textBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.error,
    marginBottom: 14,
  },
  sectionLabel: {
    fontFamily: fonts.textBold,
    fontSize: 13,
    letterSpacing: 1.5,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  sectionText: {
    fontFamily: fonts.text,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
    marginBottom: 16,
  },

  footer: { marginTop: 8 },
});
