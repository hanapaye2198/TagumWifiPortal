import { Text } from 'react-native';

import { colors, typography } from '@/constants/tokens';
import { formatLastUpdated } from '@/lib/date';

export function LastUpdatedText({
  lastUpdated,
  source,
}: {
  lastUpdated?: string;
  source?: string;
}) {
  if (!lastUpdated) {
    return null;
  }

  const suffix = source === 'cache' ? ' • available offline' : source === 'demo' ? ' • demo data' : '';

  return (
    <Text
      style={{
        color: colors.textMuted,
        fontFamily: typography.body,
        fontSize: 12,
      }}
    >
      {formatLastUpdated(lastUpdated)}
      {suffix}
    </Text>
  );
}
