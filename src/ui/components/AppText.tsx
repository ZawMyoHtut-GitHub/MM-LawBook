import { Text, type TextProps } from 'react-native';

import { useTheme } from '../theme';

const sizes = { title: 22, heading: 17, body: 15, small: 12.5 } as const;

type Props = TextProps & { size?: keyof typeof sizes; muted?: boolean; color?: string; bold?: boolean };

/** Myanmar script stacks marks above and below, so line height is generous. */
export function AppText({ size = 'body', muted, color, bold, style, ...rest }: Props) {
  const theme = useTheme();
  return (
    <Text
      {...rest}
      style={[
        {
          fontSize: sizes[size],
          lineHeight: Math.round(sizes[size] * 1.75),
          color: color ?? (muted ? theme.muted : theme.text),
          fontWeight: bold ? '700' : '400',
        },
        style,
      ]}
    />
  );
}
