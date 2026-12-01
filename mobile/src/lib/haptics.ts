import { Platform } from 'react-native';

export type HapticLevel = 'selection' | 'success' | 'error' | 'none';

// Safe lazy import of expo-haptics if installed, with zero crash if not yet installed
let HapticsModule: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  HapticsModule = require('expo-haptics');
} catch {
  // expo-haptics is not yet installed in project
  HapticsModule = null;
}

/**
 * Centralized Haptic Feedback wrapper.
 * Levels:
 * - selection: subtle tactile tick for chips, tabs, switches, segmented controls
 * - success: joyful confirmation for saving, copying code, joining timetable
 * - error: warning double-buzz for failure, network drop, wrong short code
 *
 * Safe on all platforms: immediately no-ops on Web or when expo-haptics is absent.
 */
export async function triggerHaptic(level: HapticLevel = 'selection'): Promise<void> {
  if (Platform.OS === 'web' || level === 'none' || !HapticsModule) {
    return;
  }

  try {
    switch (level) {
      case 'selection':
        if (typeof HapticsModule.selectionAsync === 'function') {
          await HapticsModule.selectionAsync();
        } else if (typeof HapticsModule.impactAsync === 'function') {
          await HapticsModule.impactAsync(HapticsModule.ImpactFeedbackStyle?.Light);
        }
        break;

      case 'success':
        if (typeof HapticsModule.notificationAsync === 'function') {
          await HapticsModule.notificationAsync(
            HapticsModule.NotificationFeedbackType?.Success
          );
        }
        break;

      case 'error':
        if (typeof HapticsModule.notificationAsync === 'function') {
          await HapticsModule.notificationAsync(
            HapticsModule.NotificationFeedbackType?.Error
          );
        }
        break;
    }
  } catch {
    // Haptics not supported or disabled on device
  }
}

