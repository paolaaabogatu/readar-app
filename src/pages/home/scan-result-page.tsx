import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Lockup } from '@/components/brand/lockup';
import { BookCover } from '@/components/home';
import { ReadarMark } from '@/components/readar/readar-mark';
import { Kicker } from '@/components/ui';
import { useThemeColors } from '@/theme/colors';
import { addFavorite, isFavorite, removeFavorite } from '@/utils/favorites';
import { authorLine, type ScanResult } from '@/utils/identify-book';

const COVERS = ['#2f5d93', '#0b2a52', '#6b533e', '#a3474d', '#55607a'];
/** O culoare de copertă stabilă pentru fiecare carte (când Google Books nu are copertă). */
const coverColor = (id: string) => COVERS[[...id].reduce((s, ch) => s + ch.charCodeAt(0), 0) % COVERS.length];

/**
 * Rezultatul scanării (Figma → DEV · „Flow 05 — Rezultat”):
 * „みつけた — Am găsit-o”, coperta, titlul, autorul · anul, potrivirea, „Rândul tău”,
 * Salvează la Favorite + Distribuie, și „Scanează altă pagină”.
 */
export function ScanResultPage() {
  const { t } = useTranslation();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ result?: string }>();

  const result = useMemo<ScanResult | null>(() => {
    try {
      return params.result ? (JSON.parse(params.result) as ScanResult) : null;
    } catch {
      return null;
    }
  }, [params.result]);

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    if (result) isFavorite(result.book.id).then(setSaved, () => {});
  }, [result]);

  if (!result) {
    // Fără rezultat (de exemplu după o repornire): înapoi la cameră
    return (
      <View className="flex-1 items-center justify-center bg-paper px-8">
        <Pressable onPress={() => router.replace('/scan')} accessibilityRole="button">
          <Text className="font-sans-medium text-[14px] text-ink">{t('result.scanAnother')}</Text>
        </Pressable>
      </View>
    );
  }

  const { book, passage, match } = result;
  const author = book.authors.join(', ') || t('result.unknownAuthor');

  const toggleSave = async () => {
    setSaving(true);
    setSaveError(false);
    try {
      if (saved) await removeFavorite(book.id);
      else await addFavorite(book, passage);
      setSaved(!saved);
    } catch (e) {
      console.warn('[favorite]', e);
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const share = () =>
    Share.share({
      message: t('result.shareMessage', { title: book.title, author, passage }),
    }).catch(() => {});

  return (
    <View className="bg-paper" style={{ flex: 1, paddingTop: insets.top + 8 }}>
      {/* Bara de sus: înapoi, logo-ul centrat, „mai mult” (cartea pe Google Books) */}
      <View className="h-12 flex-row items-center justify-between px-5">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          className="h-12 w-12 items-center justify-center"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}>
          <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
            <Path d="M12.5 4l-6 6 6 6" stroke={c.ink} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
        <Lockup />
        <View className="w-12 items-end">
          {book.link && (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={t('result.more')}
              hitSlop={12}
              onPress={() => Linking.openURL(book.link!)}>
              <Ionicons name="ellipsis-horizontal" size={22} color={c.ink} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 32, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}>
        <View className="mt-5 items-center">
          <Kicker jp="みつけた" label={t('result.kicker')} />
        </View>

        {/* Coperta: cea din Google Books sau una desenată, cu colțul momiji */}
        <View className="mt-3.5 items-center">
          {book.cover ? (
            <View style={{ width: 144, height: 212, borderRadius: 4, overflow: 'hidden', backgroundColor: c.line }}>
              <Image
                source={{ uri: book.cover }}
                style={{ flex: 1 }}
                contentFit="cover"
                transition={200}
                accessibilityLabel={t('home.cover', { title: book.title, author })}
              />
            </View>
          ) : (
            <BookCover title={book.title} author={author} color={coverColor(book.id)} width={144} bookmark />
          )}
        </View>

        <Text className="mt-[22px] text-center font-display text-[28px] leading-[34px] text-ink" numberOfLines={3}>
          {book.title}
        </Text>
        {authorLine(book) ? (
          <Text className="mt-1 text-center font-sans text-[13px] text-ink-muted">{authorLine(book)}</Text>
        ) : null}

        <View className="mt-3.5 flex-row items-center justify-center gap-2">
          <ReadarMark size={16} />
          <Text className="font-sans text-[12px] text-ink-muted">{t('result.match', { match })}</Text>
        </View>

        <View className="mt-6 h-px bg-line" />

        <Text className="mt-5 font-sans-medium text-[9px] uppercase tracking-[3.2px] text-kinako-ink">
          {t(result.source === 'photo' ? 'result.yourPage' : 'result.yourLine')}
        </Text>
        <Text className="mt-2.5 font-display-italic text-[21px] leading-[28px] text-ink">„{passage}”</Text>

        <View className="mt-10 flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: saved, busy: saving }}
            disabled={saving}
            onPress={toggleSave}
            className="h-14 flex-1 flex-row items-center justify-center gap-2.5 rounded-full bg-ink active:bg-fold">
            <Ionicons name={saved ? 'heart' : 'heart-outline'} size={22} color={c.paper} />
            <Text className="font-sans-medium text-[15px] tracking-[0.2px] text-paper">
              {saved ? t('result.saved') : t('result.save')}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('result.share')}
            onPress={share}
            className="h-14 w-12 items-center justify-center rounded-full border border-ink-muted active:bg-line">
            <Ionicons name="share-outline" size={22} color={c.ink} />
          </Pressable>
        </View>
        {saveError && (
          <Text className="mt-2.5 font-sans text-[12px] leading-[18px] text-momiji-ink">{t('result.saveError')}</Text>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/scan')}
          className="mt-6 flex-row items-center gap-4">
          <Text className="font-sans text-[13px] tracking-[0.3px] text-ink">{t('result.scanAnother')}</Text>
          <View className="h-px flex-1 bg-ink-muted" />
        </Pressable>
      </ScrollView>
    </View>
  );
}
