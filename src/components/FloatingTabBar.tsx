import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { colors, fonts, gradients, radius } from '@/theme';
import { PressableScale } from './PressableScale';
import { Txt } from './Txt';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ICONS: Record<string, [IconName, IconName]> = {
  index: ['planet', 'planet-outline'],
  tracker: ['layers', 'layers-outline'],
  profile: ['person-circle', 'person-circle-outline'],
};

/** Floating pill tab bar: the active tab expands into a gradient capsule with its label. */
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab, insets, badges = {} }: BottomTabBarProps & { badges?: Record<string, number> }) {
  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, 10) + 6 }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const { options } = descriptors[route.key];
          const label = typeof options.title === 'string' ? options.title : route.name;
          const [on, off] = ICONS[route.name] ?? ['ellipse', 'ellipse-outline'];
          const badge = badges[route.name];
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <PressableScale
              key={route.key}
              onPress={onPress}
              haptic="select"
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              style={[styles.tab, focused && styles.tabFocused]}
            >
              {focused ? (
                <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.pill}>
                  <Ionicons name={on} size={19} color={colors.text} />
                  <Txt style={styles.label} numberOfLines={1}>
                    {label}
                  </Txt>
                </LinearGradient>
              ) : (
                <View style={styles.iconOnly}>
                  <Ionicons name={off} size={22} color={colors.textDim} />
                  {badge ? (
                    <View style={styles.badge}>
                      <Txt style={styles.badgeText}>{badge}</Txt>
                    </View>
                  ) : null}
                </View>
              )}
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 7,
    width: '88%',
    maxWidth: 420,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(16,22,46,0.96)',
    borderWidth: 1,
    borderColor: colors.borderHi,
    boxShadow: '0px 16px 40px rgba(0,0,0,0.55)',
  },
  tab: { flex: 1, height: 50, borderRadius: radius.pill, overflow: 'hidden' },
  tabFocused: { flex: 1.9 },
  pill: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: radius.pill, paddingHorizontal: 12 },
  label: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  iconOnly: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 8,
    right: '28%',
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#10162E',
  },
  badgeText: { fontFamily: fonts.extrabold, fontSize: 9.5, color: colors.text },
});
