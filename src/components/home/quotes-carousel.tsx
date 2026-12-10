import { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useTranslation } from 'react-i18next';

import type { Quote } from '@/data/books';

const CARD_W = 250;
const GAP = 12;

/** Caruselul de citate (Figma → „Quotes carousel”): carduri de 250 px, cu indicatorul de puncte dedesubt. */
export function QuotesCarousel({ quotes }: { quotes: Quote[] }) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 32, gap: GAP }}
        onScroll={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / (CARD_W + GAP)))}
        scrollEventThrottle={32}>
        {quotes.map((q, i) => (
          <View
            key={q.id}
            accessible
            accessibilityLabel={t('home.quoteN', { n: i + 1, text: q.text, author: q.author, source: q.source })}
            className="min-h-[132px] flex-row rounded-[14px] border border-line bg-paper-raised px-4 py-3"
            style={{ width: Math.min(CARD_W, width - 64) }}>
            <Text className="mt-0.5 w-[30px] font-display text-[13px] text-ink-muted">({i + 1})</Text>
            <View className="mr-3 mt-1 w-px self-stretch bg-line" />
            <View className="flex-1 justify-between">
              <Text className="font-display-italic text-[18px] leading-[22.5px] text-ink">{q.text}</Text>
              <Text className="mt-2 font-sans text-[10px] text-ink-muted">
                {q.author} · {q.source}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Punctele: cel activ e o liniuță */}
      <View className="mt-2 flex-row justify-center gap-1.5" accessibilityElementsHidden>
        {quotes.map((q, i) => (
          <View key={q.id} className={`h-1 rounded-full ${i === index ? 'w-3.5 bg-ink' : 'w-1 bg-ink-whisper'}`} />
        ))}
      </View>
    </View>
  );
}
