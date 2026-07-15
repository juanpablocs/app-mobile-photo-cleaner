import { formatBytes } from '@/features/scanner/format';
import { Box, Text } from '@/theme/restyle';

export function StorageBar({
  totalBytes,
  beforeBytes,
  afterBytes,
}: {
  totalBytes: number;
  beforeBytes: number;
  afterBytes: number;
}) {
  const beforePct = Math.min(100, (beforeBytes / totalBytes) * 100);
  const afterPct = Math.min(100, (afterBytes / totalBytes) * 100);

  return (
    <Box flexDirection="row" alignItems="center" gap="three">
      <Box flex={1} gap="one">
        <Text variant="smallBold" color="delete">
          Antes
        </Text>
        <Box height={10} borderRadius="round" overflow="hidden" backgroundColor="backgroundSelected">
          <Box height="100%" borderRadius="round" backgroundColor="delete" style={{ width: `${beforePct}%` }} />
        </Box>
        <Text variant="small" color="textSecondary">
          {formatBytes(beforeBytes)} de {formatBytes(totalBytes)}
        </Text>
      </Box>

      <Text variant="subtitle" marginTop="four">
        →
      </Text>

      <Box flex={1} gap="one">
        <Text variant="smallBold" color="keep">
          Después
        </Text>
        <Box height={10} borderRadius="round" overflow="hidden" backgroundColor="backgroundSelected">
          <Box height="100%" borderRadius="round" backgroundColor="keep" style={{ width: `${afterPct}%` }} />
        </Box>
        <Text variant="small" color="textSecondary">
          {formatBytes(afterBytes)} de {formatBytes(totalBytes)}
        </Text>
      </Box>
    </Box>
  );
}
