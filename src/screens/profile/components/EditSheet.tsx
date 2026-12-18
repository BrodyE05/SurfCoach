// src/screens/profile/components/EditSheet.tsx
// A slide-up sheet with a title, content, an error line, a save button and Cancel.
// The save button says "Save" unless saveLabel changes it, and saveVariant="danger"
// makes it the red outlined style for destructive actions.

import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { Button } from '../../../ui';

interface EditSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  onSave: () => void;
  saving: boolean;
  canSave: boolean;
  error: string | null;
  saveLabel?: string;
  saveVariant?: 'primary' | 'danger';
  children: React.ReactNode;
}

export default function EditSheet({
  visible,
  title,
  onClose,
  onSave,
  saving,
  canSave,
  error,
  saveLabel = 'Save',
  saveVariant = 'primary',
  children,
}: EditSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Tapping the dimmed area closes the sheet */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>

          {children}

          {error && <Text style={styles.error}>{error}</Text>}

          <Button
            label={saveLabel}
            variant={saveVariant}
            onPress={onSave}
            loading={saving}
            disabled={!canSave}
          />
          <TouchableOpacity onPress={onClose} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 48,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  error: {
    fontFamily: fonts.text,
    fontSize: 14,
    color: colors.error,
    marginBottom: 12,
  },
  cancel: { alignItems: 'center', paddingTop: 16 },
  cancelText: {
    fontFamily: fonts.text,
    fontSize: 16,
    color: colors.textSecondary,
  },
});