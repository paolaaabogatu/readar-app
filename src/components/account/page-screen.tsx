import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBar } from '@/components/onboarding';
import { H2, Kicker, Paragraph } from '@/components/ui';

type Props = {
  /** Butonul înapoi din top bar (implicit nu: paginile din taburi n-au înapoi). */
  back?: boolean;
  jp?: string;
  kicker: string;
  title: string;
  helper?: string;
  children?: ReactNode;
  /** Spațiu jos pentru bara de taburi (paginile din taburi). */
  withTabBar?: boolean;
};

/**
 * Pagină derulabilă cu aceleași zone ca ecranele v8: top bar cu logo, kicker, titlu, helper, apoi conținutul.
 * Folosită la Cont (Figma → „Cont — Setări”).
 */
export function PageScreen({ back = false, jp, kicker, title, helper, children, withTabBar = false }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-paper" style={{ flex: 1, paddingTop: insets.top + 8 }}>
      <TopBar back={back} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + (withTabBar ? 130 : 40) }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View className="mt-9 px-8">
          <Kicker jp={jp} label={kicker} />
          <H2 className="mt-2.5">{title}</H2>
          {helper && (
            <Paragraph size="sm" tone="muted" className="mt-2.5 max-w-[300px]">
              {helper}
            </Paragraph>
          )}
        </View>
        <View className="mt-6 px-8">{children}</View>
      </ScrollView>
    </View>
  );
}
