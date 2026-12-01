import { router, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInRight, FadeOutLeft, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Icon, Pressable, Text, type IconName } from '@/components';
import { useSession, type Role } from '@/data/session';
import { useTheme } from '@/theme';

type Tone = 'blue' | 'yellow' | 'green' | 'violet';
type Chip = { icon: IconName; text: string };
type Slide = { icon: IconName; tone: Tone; title: string; text: string; chips: Chip[]; cta?: { label: string; go: () => void } };

/** Floating label around the illustration: pops in, then drifts up and down. */
function FloatChip({ chip, style, delay }: { chip: Chip; style: object; delay: number }) {
  const { c } = useTheme();
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(delay + 400, withRepeat(withSequence(withTiming(-6, { duration: 1400, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) })), -1));
  }, [delay, y]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View entering={ZoomIn.delay(delay).duration(380).easing(Easing.out(Easing.back(1.6)))} style={[{ position: 'absolute' }, style]}>
      <Animated.View
        style={[
          { height: 36, paddingHorizontal: 12, borderRadius: 999, backgroundColor: c.surface, flexDirection: 'row', alignItems: 'center', gap: 6, boxShadow: '0 8px 20px rgba(14,26,43,0.12)' },
          a,
        ]}>
        <Icon name={chip.icon} size={16} color="link" />
        <Text variant="bodyS" weight={700} style={{ fontSize: 13 }}>
          {chip.text}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

/** Tinted stage with a big icon tile in the middle and the slide's chips around it. */
function Stage({ slide }: { slide: Slide }) {
  const { c } = useTheme();
  const back = { blue: c.primarySecondary, yellow: c.attentionBack, green: c.successBack, violet: c.categoryMusicBack }[slide.tone];
  const tile = { blue: c.primary, yellow: c.urgent, green: c.successStrong, violet: c.categoryMusicText }[slide.tone];
  const spots = [
    { left: 18, top: 26 },
    { right: 18, top: 64 },
    { left: 34, bottom: 26 },
  ];
  return (
    <View style={{ height: 220, borderRadius: 28, backgroundColor: back, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: 260, height: 260, borderRadius: 130, borderWidth: 1, borderColor: 'rgba(255,255,255,0.55)' }} />
      <View style={{ position: 'absolute', width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(255,255,255,0.35)' }} />
      <Animated.View entering={ZoomIn.duration(420).easing(Easing.out(Easing.back(1.8)))} style={{ width: 88, height: 88, borderRadius: 28, backgroundColor: tile, alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 30px rgba(14,26,43,0.18)' }}>
        <Icon name={slide.icon} size={40} color={slide.tone === 'yellow' ? '#18191C' : '#FFFFFF'} />
      </Animated.View>
      {slide.chips.map((chip, i) => (
        <FloatChip key={chip.text} chip={chip} style={spots[i]!} delay={160 + i * 140} />
      ))}
    </View>
  );
}

function slidesFor(role: Role): Slide[] {
  if (role === 'employer')
    return [
      {
        icon: 'add',
        tone: 'blue',
        title: 'Start with a vacancy',
        text: 'Post a vacancy in a couple of minutes and applications start coming in. Accept the people you like and chat right in 919.',
        chips: [
          { icon: 'briefcase', text: 'Hostess · AED 15K' },
          { icon: 'users', text: '12 applications' },
          { icon: 'message', text: 'New message' },
        ],
      },
      {
        icon: 'users',
        tone: 'yellow',
        title: 'Don’t want to wait?',
        text: 'Open Talent and find people yourself: filter by field and city, watch video intros and see who can start today.',
        chips: [
          { icon: 'flash', text: 'Available today' },
          { icon: 'video', text: 'Video intro' },
          { icon: 'location', text: 'Dubai' },
        ],
      },
      {
        icon: 'sparkles',
        tone: 'violet',
        title: 'Hire without limits',
        text: 'Premium gives you more vacancies and chat requests, the first month free. Super Premium removes every limit: post and message as much as you need.',
        chips: [
          { icon: 'briefcase', text: 'Unlimited vacancies' },
          { icon: 'message', text: 'Direct messages' },
          { icon: 'star', text: 'First month free' },
        ],
        cta: { label: 'See plans', go: () => router.push('/company/subscription') },
      },
    ];
  return [
    {
      icon: 'briefcase',
      tone: 'blue',
      title: 'Show your experience',
      text: 'Add where you’ve worked and what you’ve studied. Employers pick the profile that tells them the most.',
      chips: [
        { icon: 'briefcase', text: 'Hostess · 2 yrs' },
        { icon: 'check', text: 'Diploma, Hospitality' },
        { icon: 'star', text: 'Profile 100%' },
      ],
    },
    {
      icon: 'camera',
      tone: 'violet',
      title: 'Your best photos and video',
      text: 'Photos and a video intro say more than any CV. Upload your best, sharpest shots and a short video with a smile.',
      chips: [
        { icon: 'image', text: '6 photos' },
        { icon: 'video', text: 'Video intro · 0:42' },
        { icon: 'view', text: '1.2k views' },
      ],
    },
    {
      icon: 'flash',
      tone: 'yellow',
      title: 'Free today? Say so',
      text: 'Turn on Available today and employers who need someone right now see you first. It stays on for 24 hours.',
      chips: [
        { icon: 'flash', text: 'Available today' },
        { icon: 'clock', text: 'From 18:00' },
        { icon: 'message', text: '3 invites' },
      ],
    },
    {
      icon: 'star',
      tone: 'green',
      title: 'Stand out with Premium',
      text: 'More applications, a higher place in search and a badge employers notice. Max adds unlimited applications, up to 5 videos and the top spot.',
      chips: [
        { icon: 'check', text: 'Unlimited applications' },
        { icon: 'flash', text: 'Top of search' },
        { icon: 'star', text: 'Max badge' },
      ],
      cta: { label: 'See plans', go: () => router.push('/profile/plans') },
    },
  ];
}

/**
 * Welcome tour after sign-up (product rules: onboarding). A bottom sheet over the new account's home with 3 slides for
 * employers and 4 for job seekers: Next walks through them, Skip closes the tour, the last slide offers the plans.
 */
export function WelcomeTour() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { welcome, setWelcome, user } = useSession();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const role = welcome && user?.role === welcome ? welcome : null;
  const home = role === 'employer' ? path.startsWith('/hire') : path.startsWith('/seeker');

  // Opens a moment after the new account lands on its home screen.
  useEffect(() => {
    if (!role || !home || open) return;
    const t = setTimeout(() => (setI(0), setOpen(true)), 700);
    return () => clearTimeout(t);
  }, [role, home, open]);

  if (!role) return null;
  const slides = slidesFor(role);
  const slide = slides[i]!;
  const last = i === slides.length - 1;
  const close = () => {
    setOpen(false);
    setWelcome(null);
  };

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(200)} style={{ flex: 1, backgroundColor: c.scrim }} />
      <Animated.View
        entering={FadeInDown.duration(380).easing(Easing.out(Easing.cubic))}
        accessibilityViewIsModal
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: c.surface,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          padding: 16,
          paddingBottom: Math.max(insets.bottom, 16) + 8,
          gap: 18,
          width: '100%',
          maxWidth: 600,
          alignSelf: 'center',
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 28 }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {slides.map((_, k) => (
              <View key={k} style={{ width: k === i ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: k === i ? c.primary : c.control }} />
            ))}
          </View>
          {!last ? (
            <Pressable onPress={close} accessibilityRole="button" hitSlop={10}>
              <Text variant="body" weight={700} color="textBody" style={{ fontSize: 15 }}>
                Skip
              </Text>
            </Pressable>
          ) : null}
        </View>
        <Animated.View key={`${role}-${i}`} entering={FadeInRight.duration(340).easing(Easing.out(Easing.cubic))} exiting={FadeOutLeft.duration(200)} style={{ gap: 18 }}>
          <Stage slide={slide} />
          <View style={{ gap: 8, paddingHorizontal: 4 }}>
            <Text variant="title" accessibilityRole="header" style={{ fontSize: 22, lineHeight: 28 }}>
              {slide.title}
            </Text>
            <Text variant="body" color="textBody" style={{ fontSize: 15, lineHeight: 22 }}>
              {slide.text}
            </Text>
          </View>
        </Animated.View>
        <View style={{ gap: 8 }}>
          {last ? (
            <>
              {slide.cta ? <Button label={slide.cta.label} size="l" onPress={() => (close(), slide.cta!.go())} /> : null}
              <Button label="Maybe later" size="l" variant="secondary" onPress={close} />
            </>
          ) : (
            <Button label="Next" size="l" onPress={() => setI(i + 1)} />
          )}
        </View>
      </Animated.View>
    </Modal>
  );
}
