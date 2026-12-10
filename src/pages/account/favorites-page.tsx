import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { PageScreen } from '@/components/account';
import { Paragraph } from '@/components/ui';
import { useThemeColors } from '@/theme/colors';
import { listFavorites, removeFavorite, type Favorite } from '@/utils/favorites';

/** Favorite (tab): cărțile salvate din rezultatul scanării. */
export function FavoritesPage() {
  const { t } = useTranslation();
  const c = useThemeColors();
  const [items, setItems] = useState<Favorite[] | null>(null);
  const [failed, setFailed] = useState(false);

  // Reîncărcăm de fiecare dată când deschizi tabul (poate ai salvat o carte între timp)
  useFocusEffect(
    useCallback(() => {
      listFavorites().then(
        (list) => {
          setItems(list);
          setFailed(false);
        },
        (e) => {
          console.warn('[favorites]', e?.message);
          setFailed(true);
          setItems([]);
        },
      );
    }, []),
  );

  const remove = async (bookId: string) => {
    setItems((list) => list?.filter((f) => f.book_id !== bookId) ?? null);
    await removeFavorite(bookId).catch(() => {});
  };

  return (
    <PageScreen
      withTabBar
      jp="すき"
      kicker={t('favorites.kicker')}
      title={t('favorites.title')}
      helper={items?.length ? undefined : t('favorites.helper')}>
      {items === null ? (
        <ActivityIndicator color={c.ink} style={{ alignSelf: 'flex-start' }} />
      ) : items.length === 0 ? (
        <View>
          <Paragraph size="sm" tone="muted">
            {failed ? t('favorites.loadError') : t('favorites.empty')}
          </Paragraph>
          <Pressable onPress={() => router.push('/scan')} accessibilityRole="button" className="mt-5 self-start">
            <Text className="font-sans-medium text-[14px] text-ink underline">{t('favorites.scanFirst')}</Text>
          </Pressable>
        </View>
      ) : (
        <View className="gap-5">
          {items.map((f) => (
            <View key={f.id} className="flex-row">
              <View style={{ width: 56, height: 82, borderRadius: 3, overflow: 'hidden', backgroundColor: c.line }}>
                {f.cover ? (
                  <Image source={{ uri: f.cover }} style={{ flex: 1 }} contentFit="cover" />
                ) : (
                  <View style={{ flex: 1, backgroundColor: '#2f5d93' }} />
                )}
              </View>
              <View className="ml-4 flex-1">
                <Text className="font-display text-[19px] leading-[23px] text-ink" numberOfLines={2}>
                  {f.title}
                </Text>
                <Text className="mt-0.5 font-sans text-[12px] text-ink-muted" numberOfLines={1}>
                  {[f.authors.join(', '), f.year].filter(Boolean).join(' · ')}
                </Text>
                {f.passage ? (
                  <Text className="mt-1.5 font-display-italic text-[14px] leading-[19px] text-ink" numberOfLines={2}>
                    „{f.passage}”
                  </Text>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('favorites.remove')}
                hitSlop={10}
                onPress={() => remove(f.book_id)}
                className="ml-2 pt-1">
                <Ionicons name="heart" size={20} color={c.momiji} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </PageScreen>
  );
}
