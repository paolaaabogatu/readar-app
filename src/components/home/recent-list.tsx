import { Text, View } from 'react-native';

export type RecentItem = { id: string; title: string; author: string; cover: string; meta: string };

/** Lista „Găsite recent” (Figma → „Recent list”): copertă mică, titlu, autor și cum / când a fost găsită. */
export function RecentList({ label, items }: { label: string; items: RecentItem[] }) {
  return (
    <View>
      <Text className="font-sans text-[11px] text-ink-muted">{label}</Text>
      <View className="mt-2 gap-2">
        {items.map((item) => (
          <View
            key={item.id}
            accessible
            accessibilityLabel={`${item.title}, ${item.author}, ${item.meta}`}
            className="h-12 flex-row items-center">
            <View style={{ width: 28, height: 40, borderRadius: 2, backgroundColor: item.cover }} />
            <View className="ml-3 flex-1">
              <Text numberOfLines={1} className="font-display text-[16px] leading-[19px] text-ink">
                {item.title}
              </Text>
              <Text numberOfLines={1} className="mt-0.5 font-sans text-[11px] text-ink-muted">
                {item.author}
              </Text>
            </View>
            <Text className="ml-3 font-sans text-[11px] text-ink-muted">{item.meta}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
