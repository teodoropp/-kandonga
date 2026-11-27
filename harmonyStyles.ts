import { StyleSheet, Platform } from 'react-native';

/**
 * harmonyColors
 * Core HarmonyOS Light Mode palette for "Meu Stock".
 * Uses clean surfaces, high-contrast typography, and functional green accents.
 */
export const harmonyColors = {
  primary: '#009665',        // Green Accent
  primaryLight: '#E6F4EA',   // Light accent background
  background: '#F9F9FB',     // Clean page background
  surface: '#FFFFFF',        // Pure white surface
  surfaceLow: '#F2F2F7',     // Ultra-light grey for non-active elements
  border: 'rgba(0, 0, 0, 0.05)', // Subtle borders
  textPrimary: '#1C1C1E',    // Primary high-contrast text
  textSecondary: '#8E8E93',  // Muted secondary text
  textTertiary: '#515F74',   // Slate secondary text
  error: '#FF453A',          // Delete / Warning accent
};

/**
 * harmonyMetrics
 * Precise geometry constraints enforcing extreme symmetry and standard spacing.
 */
export const harmonyMetrics = {
  buttonHeight: 50,
  borderRadiusFull: 9999,    // Perfect capsule / pill shape
  paddingHorizontal: 16,     // Screen edge padding
  gap: 12,                   // Standard gap between side-by-side elements
};

/**
 * harmonyStyles
 * Reusable layout, border, and shadow styles that match the HarmonyOS Design guidelines.
 */
export const harmonyStyles = StyleSheet.create({
  // Action Bar Layout
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: harmonyMetrics.paddingHorizontal,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 8 : 16,
    gap: harmonyMetrics.gap,
    width: '100%',
  },
  // Extreme Pill Capsule Base Style
  pillButton: {
    flex: 1,
    height: harmonyMetrics.buttonHeight,
    borderRadius: harmonyMetrics.borderRadiusFull,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Harmony Lite Button surface
  cancelButton: {
    backgroundColor: harmonyColors.surfaceLow,
    borderWidth: 1,
    borderColor: harmonyColors.border,
  },
  // Harmony Accent Button surface
  confirmButton: {
    backgroundColor: harmonyColors.primary,
  },
  // Premium Ambient Soft Shadow for Confirmation
  confirmShadow: {
    ...Platform.select({
      ios: {
        shadowColor: harmonyColors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  // Button Texts
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  cancelText: {
    color: harmonyColors.textPrimary,
  },
  confirmText: {
    color: '#FFFFFF',
  },
});
