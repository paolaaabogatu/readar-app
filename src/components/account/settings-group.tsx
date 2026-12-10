import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

type Props = {
  /** Eticheta de deasupra grupului („ABONAMENT”, „APLICAȚIE”…). Opțional. */
  label?: string;
  children: ReactNode;
  className?: string;
};

/** Grupul de rânduri din setări: card hârtie ridicată, colțuri de 14, cu eticheta mică deasupra. */
export function SettingsGroup({ label, children, className }: Props) {
  return (
    <View className={className}>
      {label && (
        <Text className="mb-2 font-sans-medium text-[9px] uppercase tracking-[3.6px] text-ink-muted">{label}</Text>
      )}
      <View className="overflow-hidden rounded-[14px] bg-paper-raised">{children}</View>
    </View>
  );
}
