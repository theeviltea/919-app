import { Image } from 'expo-image';
import type { ImageSourcePropType } from 'react-native';
import { ScrollView, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Button, Icon, Pressable, Text, type IconName } from '@/components';
import { useTheme } from '@/theme';

/** One clip. Most are recorded vertically (9:16); a horizontal upload (16:9) gets its own layout. */
export type ReelVideo = {
  poster: ImageSourcePropType;
  duration: string;
  title: string;
  orientation?: 'vertical' | 'horizontal';
  /** Prototype only: one mock photo per person, cropped differently per clip. */
  crop?: { scale: number; pos: { top?: string; left?: string } };
};

const RATIO = 16 / 9;
/** Row of several clips: one height for all; horizontal clips are shown 4:3 there, full 16:9 in the player. */
const ROW_H = 224;
const rowWidth = (v: ReelVideo) => (v.orientation === 'horizontal' ? Math.round((ROW_H * 4) / 3) : Math.round(ROW_H / RATIO));

/** Bottom shade so the title and duration read on any poster. */
function Shade({ id }: { id: string }) {
  return (
    <Svg style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' }} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1 1">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0E1A2B" stopOpacity="0" />
          <Stop offset="1" stopColor="#0E1A2B" stopOpacity="0.78" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="1" height="1" fill={`url(#${id})`} />
    </Svg>
  );
}

/** A 9:16 poster: play button in the middle, title and duration on a shade at the bottom. */
export function VideoCard({ v, width, height, onPress, index = 0, tint, showTitle = true, showMeta = true }: { v: ReelVideo; width: number | '100%'; height?: number; onPress: () => void; index?: number; tint?: string; showTitle?: boolean; showMeta?: boolean }) {
  const { c } = useTheme();
  const h = height ?? (typeof width === 'number' ? Math.round(width * RATIO) : undefined);
  const play = typeof width !== 'number' || width >= 150 ? 52 : 44;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Play ${v.title}, ${v.duration}`} style={{ width }}>
      <View style={{ width, height: h, aspectRatio: h ? undefined : RATIO, borderRadius: 20, overflow: 'hidden', backgroundColor: tint ?? c.avatar4 }}>
        <Image
          source={v.poster}
          contentFit="cover"
          contentPosition={(v.crop?.pos as never) ?? { top: '25%' }}
          style={{ width: '100%', height: '100%', transform: [{ scale: v.crop?.scale ?? 1 }] }}
        />
        {showMeta ? <Shade id={`reel-shade-${index}`} /> : null}
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: play, height: play, borderRadius: play / 2, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center', paddingLeft: 3 }}>
            <Icon name="play-filled" size={play * 0.36} color="#18191C" />
          </View>
        </View>
        {showMeta ? (
        <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12, gap: 4 }}>
          {showTitle ? (
            <Text variant="bodyS" weight={700} color="#FFFFFF" numberOfLines={2} style={{ fontSize: 13, lineHeight: 17 }}>
              {v.title}
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="video" size={13} color="#FFFFFF" />
            <Text variant="caption" weight={600} color="#FFFFFF" style={{ fontSize: 12 }}>
              {v.duration}
            </Text>
          </View>
        </View>
        ) : null}
      </View>
    </Pressable>
  );
}

/** Dashed 9:16 slot after the clips: add one more (own Max profile) or see what Max unlocks. */
function AddSlot({ width, height, label, sub, icon, onPress }: { width: number; height: number; label: string; sub: string; icon: 'add' | 'lock'; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ width }}>
      <View
        style={{
          width,
          height,
          borderRadius: 20,
          borderWidth: 1.5,
          borderStyle: 'dashed',
          borderColor: c.placeholderDashed,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          paddingHorizontal: 14,
        }}>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.primarySecondary, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={20} color="link" />
        </View>
        <Text variant="bodyS" weight={700} style={{ fontSize: 13, textAlign: 'center' }}>
          {label}
        </Text>
        <Text variant="caption" color="textBody" style={{ fontSize: 12, textAlign: 'center' }}>
          {sub}
        </Text>
      </View>
    </Pressable>
  );
}

type Props = {
  videos: ReelVideo[];
  onOpen: (index: number) => void;
  views?: string;
  tint?: string;
  /** Single clip: the line under the numbers. */
  hint: string;
  /** The seeker's own profile: Replace next to Watch, and the add / Max slot after the clips. */
  own?: { onReplace: () => void; add?: { label: string; sub: string; locked?: boolean; onPress: () => void } };
};

/**
 * Video block of a seeker profile, built for vertical clips. One vertical clip: a large 9:16 poster with length, views
 * and actions beside it. One horizontal clip: a full-width 16:9 poster with numbers and actions below. Several (Max):
 * a row of posters of one height you scroll sideways (9:16 and, for horizontal clips, 4:3), titles on the posters.
 */
export function VideoReel({ videos, onOpen, views, tint, hint, own }: Props) {
  const { c } = useTheme();
  const stats = ([['clock', videos[0]?.duration ?? '', 'Length'], ...(views ? [['view', views, 'Views']] : [])] as [IconName, string, string][]).map(([icon, val, l]) => (
    <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.input, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={18} color="textBody" />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="title" numberOfLines={1} style={{ fontSize: 17, lineHeight: 22 }}>
          {val}
        </Text>
        <Text variant="caption" color="textBody">
          {l}
        </Text>
      </View>
    </View>
  ));
  if (videos.length === 1 && !own?.add && videos[0].orientation === 'horizontal') {
    // A horizontal upload: full-width 16:9 poster, numbers and actions below it.
    return (
      <View style={{ gap: 14 }}>
        <VideoCard v={videos[0]} width="100%" onPress={() => onOpen(0)} tint={tint} showTitle={false} showMeta={false} />
        <View style={{ flexDirection: 'row', gap: 12 }}>{stats}</View>
        <Text variant="bodyS" color="textBody" style={{ fontSize: 13, lineHeight: 18 }}>
          {hint}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Button label="Watch" size="s" icon="play-filled" onPress={() => onOpen(0)} />
          </View>
          {own ? (
            <View style={{ flex: 1 }}>
              <Button label="Replace" size="s" variant="secondary" onPress={own.onReplace} />
            </View>
          ) : null}
        </View>
      </View>
    );
  }
  if (videos.length === 1 && !own?.add) {
    const v = videos[0];
    return (
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <VideoCard v={v} width={150} onPress={() => onOpen(0)} tint={tint} showTitle={false} showMeta={false} />
        <View style={{ flex: 1, minWidth: 0, justifyContent: 'space-between', paddingVertical: 2 }}>
          <View style={{ gap: 14 }}>
            {stats.map((el) => <View key={el.key} style={{ flexDirection: 'row' }}>{el}</View>)}
            <Text variant="bodyS" color="textBody" style={{ fontSize: 13, lineHeight: 18 }}>
              {hint}
            </Text>
          </View>
          <View style={{ gap: 8 }}>
            <Button label="Watch" size="s" icon="play-filled" onPress={() => onOpen(0)} />
            {own ? <Button label="Replace" size="s" variant="secondary" onPress={own.onReplace} /> : null}
          </View>
        </View>
      </View>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 18 }}>
      {videos.map((v, i) => (
        <VideoCard key={i} v={v} width={rowWidth(v)} height={ROW_H} index={i} tint={tint} showTitle={videos.length > 1} onPress={() => onOpen(i)} />
      ))}
      {own?.add ? <AddSlot width={rowWidth({} as ReelVideo)} height={ROW_H} label={own.add.label} sub={own.add.sub} icon={own.add.locked ? 'lock' : 'add'} onPress={own.add.onPress} /> : null}
    </ScrollView>
  );
}
