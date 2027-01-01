import Ionicons from '@expo/vector-icons/Ionicons';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, radius, USE_NATIVE_DRIVER } from '@/theme';
import { Txt } from './Txt';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type ToastFn = (message: string, icon?: IconName) => void;

/** A problem shows in coral and stays long enough to read; good news is green, anything else is neutral. */
const TONE: Partial<Record<IconName, string>> = {
  'alert-circle': colors.coral,
  'information-circle': colors.sky,
  'trash-outline': colors.textDim,
  'bookmark-outline': colors.textDim,
};

const ToastContext = createContext<ToastFn>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<{ message: string; icon: IconName } | null>(null);
  const v = useState(() => new Animated.Value(0))[0];
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback<ToastFn>(
    (message, icon = 'checkmark-circle') => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ message, icon });
      Animated.spring(v, { toValue: 1, useNativeDriver: USE_NATIVE_DRIVER, speed: 18, bounciness: 7 }).start();
      timer.current = setTimeout(() => {
        Animated.timing(v, { toValue: 0, duration: 220, easing: Easing.in(Easing.quad), useNativeDriver: USE_NATIVE_DRIVER }).start(() => setToast(null));
      }, icon === 'alert-circle' ? 5000 : 1900);
    },
    [v],
  );

  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [-80, 0] });
  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View style={[styles.wrap, { top: insets.top + 10, opacity: v, transform: [{ translateY }] }]}>
          <View style={styles.toast}>
            <Ionicons name={toast.icon} size={18} color={TONE[toast.icon] ?? colors.mint} />
            <Txt style={styles.text}>{toast.message}</Txt>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center', pointerEvents: 'none' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: 520,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: '#18213F',
    borderWidth: 1,
    borderColor: colors.borderHi,
    boxShadow: '0px 10px 30px rgba(0,0,0,0.45)',
  },
  text: { flexShrink: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
});
