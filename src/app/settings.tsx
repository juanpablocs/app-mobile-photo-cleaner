import { useTheme } from '@shopify/restyle';
import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, Spacing } from '@/constants/theme';
import { Box, Text, Theme } from '@/theme/restyle';

// Local-only form state for now — persisting credentials (Keychain) and driving the
// actual WebDAV/Drive backup engine come in a later pass.
export default function SettingsScreen() {
  const theme = useTheme<Theme>();
  const [baseUrl, setBaseUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const inputStyle = [
    styles.input,
    { color: theme.colors.text, borderColor: theme.colors.backgroundSelected },
  ];

  return (
    <Box flex={1} backgroundColor="background">
      <SafeAreaView style={{ flex: 1 }}>
        <Box
          flex={1}
          paddingHorizontal="four"
          paddingTop="three"
          gap="three"
          style={{ paddingBottom: BottomTabInset + theme.spacing.three }}>
          <Text variant="subtitle">Respaldo</Text>
          <Text variant="small" color="textSecondary">
            Configura dónde se guardan tus fotos antes de eliminarlas.
          </Text>

          <Box backgroundColor="backgroundElement" borderRadius="three" padding="three" gap="three">
            <Text variant="smallBold">Synology (WebDAV)</Text>

            <Box gap="one">
              <Text variant="small" color="textSecondary">
                URL del servidor
              </Text>
              <TextInput
                value={baseUrl}
                onChangeText={setBaseUrl}
                placeholder="https://mi-nas.example.com:5006"
                placeholderTextColor={theme.colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={inputStyle}
              />
            </Box>

            <Box gap="one">
              <Text variant="small" color="textSecondary">
                Usuario
              </Text>
              <TextInput
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                style={inputStyle}
              />
            </Box>

            <Box gap="one">
              <Text variant="small" color="textSecondary">
                Contraseña
              </Text>
              <TextInput value={password} onChangeText={setPassword} secureTextEntry style={inputStyle} />
            </Box>
          </Box>

          <Box backgroundColor="backgroundElement" borderRadius="three" padding="three" gap="three">
            <Text variant="smallBold">Google Drive</Text>
            <Text variant="small" color="textSecondary">
              Próximamente — inicio de sesión OAuth 2.0.
            </Text>
          </Box>
        </Box>
      </SafeAreaView>
    </Box>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
});
