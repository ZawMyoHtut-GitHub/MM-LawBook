import { Ionicons } from '@expo/vector-icons';
import { useEffect, useSyncExternalStore } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { closeDialog, getFeedback, hideToast, subscribeFeedback } from '../../state/feedback';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';

const TOAST_MS = 2500;

export function FeedbackHost() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { dialogs, toast } = useSyncExternalStore(subscribeFeedback, getFeedback);
  const dialog = dialogs[0];

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hideToast, TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <>
      {toast ? (
        <View pointerEvents="none" style={[styles.toastArea, { bottom: insets.bottom + 72 }]}>
          <View
            accessibilityLiveRegion="polite"
            style={[styles.toast, { backgroundColor: theme.card, borderColor: theme.accent }]}>
            <Ionicons name="information-circle" size={18} color={theme.accent} />
            <AppText size="small" style={styles.toastText}>
              {toast.message}
            </AppText>
          </View>
        </View>
      ) : null}

      <Modal
        visible={dialog !== undefined}
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        animationType="fade"
        onRequestClose={closeDialog}>
        <View style={styles.backdrop}>
          {dialog ? (
            <View style={[styles.sheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <AppText size="heading" bold style={styles.center}>
                {dialog.title}
              </AppText>
              {dialog.message ? (
                <ScrollView style={styles.body}>
                  <AppText muted style={styles.center}>
                    {dialog.message}
                  </AppText>
                </ScrollView>
              ) : null}
              {dialog.actions.map((action) => (
                <Button
                  key={action.label}
                  label={action.label}
                  variant={action.variant}
                  onPress={() => {
                    closeDialog();
                    action.onPress?.();
                  }}
                />
              ))}
            </View>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  toastArea: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  toast: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    elevation: 4,
  },
  toastText: { flexShrink: 1 },
  backdrop: { flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 32 },
  sheet: { borderRadius: 24, borderWidth: 1, padding: 20, gap: 12 },
  body: { maxHeight: 220 },
  center: { textAlign: 'center' },
});
