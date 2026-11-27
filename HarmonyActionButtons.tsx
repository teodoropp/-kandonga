import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  SafeAreaView,
} from 'react-native';
import { harmonyStyles } from './harmonyStyles';

interface HarmonyActionButtonsProps {
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

/**
 * HarmonyActionButtons
 * A highly polished bottom action buttons component following HarmonyOS UI design principles.
 * Features extreme pill-shaped symmetry, identical sizing, and responsive layout.
 * Optimized to use the shared harmonyStyles library.
 */
export const HarmonyActionButtons: React.FC<HarmonyActionButtonsProps> = ({
  onConfirm,
  onCancel,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
}) => {
  return (
    <SafeAreaView style={styles.safeContainer}>
      <View style={harmonyStyles.actionBar}>
        {/* Cancel Button (Harmony Lite Style) */}
        <TouchableOpacity
          style={[harmonyStyles.pillButton, harmonyStyles.cancelButton]}
          onPress={onCancel}
          activeOpacity={0.8}
        >
          <Text style={[harmonyStyles.buttonText, harmonyStyles.cancelText]}>
            {cancelText}
          </Text>
        </TouchableOpacity>

        {/* Confirm Button (Harmony Accent Style with Shadow) */}
        <TouchableOpacity
          style={[
            harmonyStyles.pillButton,
            harmonyStyles.confirmButton,
            harmonyStyles.confirmShadow,
          ]}
          onPress={onConfirm}
          activeOpacity={0.8}
        >
          <Text style={[harmonyStyles.buttonText, harmonyStyles.confirmText]}>
            {confirmText}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    width: '100%',
    backgroundColor: 'transparent',
  },
});

export default HarmonyActionButtons;

