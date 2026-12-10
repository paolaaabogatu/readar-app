import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Lockup } from '@/components/brand';
import { RecentList, ScanButton, type RecentItem } from '@/components/home';
import { useAuth } from '@/context/auth-context';
import { microSeasonFor } from '@/data/micro-seasons';
import { useLanguage } from '@/i18n';
import { listRecentScans, type RecentScan } from '@/utils/favorites';
import { displayName } from '@/utils/profile';

/** Salutul după ora din zi (cheia din traduceri). */
function greetingKey(date = new Date()) {
  const h = date.getHours();
  if (h >= 5 && h < 11) return 'home.greeting.morning' as const;
  if (h >= 11 && h < 18) return 'home.greeting.day' as const;
  return 'home.greeting.evening' as const;
}

// „ほんをさがす” (caută cartea), scris vertical, câte un caracter pe rând (tategaki)
const TATEGAKI = ['ほ', 'ん', 'を', 'さ', 'が', 'す'];

const COVERS = ['#2f5d93', '#0b2a52', '#6b533e', '#a3474d', '#55607a'];

/**
 * Acasă (Figma → „Home — Anotimpul zilei (72 kō · cerere client)”, varianta A; noaptea, varianta B Yoru):
 * salutul și anotimpul mic al zilei, floarea care deschide scanarea și cărțile găsite recent.
 */
export function HomePage() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { language } = useLanguage();

  const firstName = displayName(user).split(' ')[0];
  const season = microSeasonFor();

  // Ultimele cărți găsite (tabelul `scans`), reîncărcate când revii pe Acasă
  const [scans, setScans] = useState<RecentScan[]>([]);
  useFocusEffect(
    useCallback(() => {
      listRecentScans().then(setScans, (e) => console.warn('[home] scans:', e?.message));
    }, []),
  );

  const dayLabel = (iso: string) => {
    const d = new Date(iso);
    const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
    if (days === 0) return t('home.today');
    if (days === 1) return t('home.yesterday');
    return d.toLocaleDateString(language, { day: 'numeric', month: 'short' });
  };

  const recent: RecentItem[] = scans.map((s, i) => ({
    id: s.id,
    title: s.title,
    author: s.authors.join(', '),
    cover: COVERS[i % COVERS.length],
    meta: `${s.source === 'photo' ? t('home.scanned') : t('home.byText')} · ${dayLabel(s.created_at)}`,
  }));

  return (
    <View className="bg-paper" style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: insets.bottom + 130 }}
        showsVerticalScrollIndicator={false}>
        <View className="px-8">
          <Lockup size={24} />

          {/* Salutul și anotimpul zilei, cu „caută cartea” scris vertical în dreapta */}
          <View className="mt-8 flex-row">
            <View className="flex-1 pr-4">
              <Text accessibilityRole="header" className="font-display text-[36px] leading-[40px] text-ink">
                {t(greetingKey())}, {firstName || t('home.reader')}.
              </Text>
              <Text lang="ja" className="mt-4 font-jp text-[13px] tracking-[2.3px] text-kinako-ink">
                {season.kana}
              </Text>
              <Text className="mt-1.5 max-w-[290px] font-sans text-[12px] leading-[18px] text-ink-muted">
                {t('home.seasonNote', { season: language === 'en' ? season.en : season.ro })}
              </Text>
            </View>
            <View
              className="items-center pt-1"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants">
              {TATEGAKI.map((ch, i) => (
                <Text key={i} lang="ja" className="font-jp text-[12px] leading-[24px] text-kinako-ink">
                  {ch}
                </Text>
              ))}
              <View className="mt-2 h-5 w-px bg-ink-whisper" />
            </View>
          </View>

          <View className="mt-7 h-px bg-line" />
          <Text className="mx-auto mt-5 max-w-[300px] text-center font-sans text-[12px] leading-[18px] text-ink-muted">
            {t('home.scanHelper')}
          </Text>
        </View>

        {/* Floarea: atingi și scanezi */}
        <View className="mt-5 items-center">
          <ScanButton accessibilityLabel={t('home.scanA11y')} onPress={() => router.push('/scan')} />
          <Text className="mt-2 font-sans-medium text-[9px] uppercase tracking-[3.6px] text-ink-muted">
            {t('home.tapFlower')}
          </Text>
        </View>

        <View className="mt-9 px-8">
          {recent.length > 0 ? (
            <RecentList label={t('home.recent')} items={recent} />
          ) : (
            <Text className="font-sans text-[11px] text-ink-muted">{t('home.recentEmpty')}</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
