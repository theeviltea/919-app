import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { Tabs } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Platform, View, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Pressable } from './Pressable';
import { Text } from './Text';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];
export type TabMeta = Record<string, { label: string; icon: IconName; badge?: number }>;
/** Round action next to the tab bar (employer: Post a new vacancy). `after` is kept for older call sites. */
export type TabCenter = { after: string; label: string; icon: IconName; onPress: () => void };

const BAR_H = 64;
const SIDE = 16;
const GAP = 12;
/** iOS 26 renders real Liquid Glass; everywhere else the glass is drawn with blur, a light rim and a shadow. */
const NATIVE_GLASS = Platform.OS === 'ios' && isLiquidGlassAvailable();

/**
 * Glass surface in the style of Apple's Liquid Glass. Native glass on iOS 26, a blurred translucent panel on web and
 * older iOS, a near-opaque panel on Android (no backdrop blur there).
 */
function Glass({ style, radius, tint, children }: { style: ViewStyle; radius: number; tint?: string; children?: ReactNode }) {
  const { scheme } = useTheme();
  const dark = scheme === 'dark';
  if (NATIVE_GLASS) {
    return (
      <GlassView glassEffectStyle="regular" isInteractive colorScheme={scheme} tintColor={tint} style={[{ borderRadius: radius, overflow: 'hidden' }, style]}>
        {children}
      </GlassView>
    );
  }
  const android = Platform.OS === 'android';
  const fill = tint ?? (dark ? (android ? 'rgba(36,38,43,0.96)' : 'rgba(32,34,39,0.58)') : android ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.55)');
  return (
    <View
      style={[
        {
          borderRadius: radius,
          backgroundColor: fill,
          borderWidth: 1,
          borderColor: tint ? 'rgba(255,255,255,0.45)' : dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.75)',
          boxShadow: tint
            ? '0 12px 28px rgba(31,111,217,0.35), inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -2px 4px rgba(14,26,43,0.15)'
            : dark
              ? '0 12px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)'
              : '0 12px 32px rgba(14,26,43,0.16), 0 2px 6px rgba(14,26,43,0.06), inset 0 1px 0 rgba(255,255,255,0.95)',
        },
        { backdropFilter: 'blur(14px) saturate(1.9)' } as object,
        style,
      ]}>
      {children}
    </View>
  );
}

/**
 * 919 tab bar, Liquid Glass style: a floating capsule inset from the screen edges, content scrolls under it.
 * The active tab sits on a soft capsule and is recoloured `primary`; icons stay stroke. Badge = unread count.
 * The employer's Post action is a separate round glass button to the right of the bar.
 */
export function TabBar({ state, navigation, insets, meta, aliases = {}, center }: TabBarProps & { meta: TabMeta; aliases?: Record<string, string>; center?: TabCenter }) {
  const { c, scheme } = useTheme();
  const dark = scheme === 'dark';
  const current = state.routes[state.index]?.name;
  const activeName = aliases[current] ?? current;
  const bottom = Math.max(insets.bottom - 12, 12);
  return (
    <>
      <Glass radius={BAR_H / 2} style={{ position: 'absolute', left: SIDE, right: center ? SIDE + BAR_H + GAP : SIDE, bottom, height: BAR_H, padding: 4, flexDirection: 'row' }}>
        {state.routes.map((route, i) => {
          const m = meta[route.name];
          if (!m) return null;
          const focused = route.name === activeName;
          const col = focused ? 'primary' : dark ? 'textHeadline' : 'textBody';
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={m.badge ? `${m.label}, ${m.badge} unread` : m.label}
              onPress={() => {
                const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (state.index !== i && !e.defaultPrevented) navigation.navigate(route.name);
              }}
              style={{
                flex: 1,
                minWidth: 0,
                borderRadius: (BAR_H - 8) / 2,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? (dark ? 'rgba(255,255,255,0.12)' : 'rgba(14,26,43,0.07)') : 'transparent',
              }}>
              <View style={{ height: 28, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={m.icon} size={22} color={col} />
                {m.badge ? (
                  <View
                    style={{
                      position: 'absolute',
                      top: -2,
                      left: 12,
                      minWidth: 18,
                      height: 18,
                      paddingHorizontal: 5,
                      borderRadius: 9,
                      backgroundColor: c.error,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Text variant="caption" weight={700} color="#FFFFFF" style={{ fontSize: 10, lineHeight: 12 }}>
                      {m.badge > 99 ? '99+' : m.badge}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text variant="caption" weight={600} color={col} numberOfLines={1} style={{ fontSize: 10, lineHeight: 13 }}>
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </Glass>
      {center ? (
        <Glass radius={BAR_H / 2} tint={NATIVE_GLASS ? c.primary : 'rgba(53,137,242,0.94)'} style={{ position: 'absolute', right: SIDE, bottom, width: BAR_H, height: BAR_H }}>
          <Pressable
            onPress={center.onPress}
            accessibilityRole="button"
            accessibilityLabel={center.label}
            style={{ width: '100%', height: '100%', borderRadius: BAR_H / 2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={center.icon} size={26} color="#FFFFFF" />
          </Pressable>
        </Glass>
      ) : null}
    </>
  );
}

/** Bottom padding for scroll content under the floating tab bar. */
export const TAB_BAR_SPACE = 96;
