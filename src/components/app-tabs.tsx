import { useTheme } from '@shopify/restyle';
import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { Theme } from '@/theme/restyle';

export default function AppTabs() {
  const theme = useTheme<Theme>();

  return (
    <NativeTabs
      backgroundColor={theme.colors.background}
      indicatorColor={theme.colors.backgroundElement}
      labelStyle={{ selected: { color: theme.colors.text } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="similars">
        <NativeTabs.Trigger.Label>Similares</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="photo.on.rectangle.angled" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="screenshots">
        <NativeTabs.Trigger.Label>Capturas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="camera.viewfinder" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="videos">
        <NativeTabs.Trigger.Label>Videos</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="video" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="heavies">
        <NativeTabs.Trigger.Label>Pesadas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="internaldrive" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Ajustes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
