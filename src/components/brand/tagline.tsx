import { Text, type TextProps } from 'react-native';
import { useTranslation } from 'react-i18next';

type Props = TextProps & {
  className?: string;
};

/** Sloganul Readar, cu italice roz: „Citește. Respiră. Înflorește.” */
export function Tagline({ className, children, ...rest }: Props) {
  const { t } = useTranslation();
  return (
    <Text className={`font-display-italic text-h3 text-momiji ${className ?? ''}`} {...rest}>
      {children ?? t('brand.tagline')}
    </Text>
  );
}
