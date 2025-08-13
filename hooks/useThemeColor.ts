/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useAccentColor } from '@/contexts/AccentColorContext';

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark
) {
  const theme = useColorScheme() ?? 'light';
  const { accentColor } = useAccentColor();
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  }
  if (colorName === 'tint' || colorName === 'tabIconSelected') {
    return accentColor;
  }
  return Colors[theme][colorName];
}
