import { Cancel01Icon } from '@hugeicons-pro/core-stroke-rounded';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { palette } from '@/constants/colors';
import { fonts } from '@/constants/fonts';

/**
 * The header shared by every modal route: a left-placed title (iOS centers
 * regular titles) and a close button.
 *
 * Two implementations, because the iOS 26 stack toolbar is iOS-only. On iOS the
 * items are hoisted into the transparent native header configured in
 * `app/_layout.tsx`, so content scrolls under the progressive blur. Android has
 * no such toolbar — a Stack.Toolbar route there renders the title with no close
 * button and nothing insetting the content below it — so it overrides the
 * route's options with an ordinary opaque header instead.
 *
 * Render it as a sibling of the screen body, not inside a ScrollView.
 */
export function ModalToolbar({ title }: { title: string }) {
  const colors = useColorScheme() === 'dark' ? palette.dark : palette.light;

  const handleClose = () => {
    Haptics.selectionAsync();
    router.back();
  };

  if (Platform.OS !== 'ios') {
    return (
      <Stack.Screen
        options={{
          headerShown: true,
          headerTransparent: false,
          headerTitle: title,
          headerTitleAlign: 'left',
          // The close button is the one dismiss control; the default back arrow
          // beside it would be a second one doing the same thing.
          headerBackVisible: false,
          headerTitleStyle: { fontFamily: fonts.semibold, fontSize: 21 },
          // Replaces the shared progressive blur: the header is opaque here, so
          // the navigator insets the content below it instead of overlapping.
          headerBackground: () => (
            <View style={{ flex: 1, backgroundColor: colors.background }} />
          ),
          headerRight: () => (
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={10}
              style={({ pressed }) => pressed && { opacity: 0.6 }}>
              <HugeiconsIcon icon={Cancel01Icon} size={24} color={colors.foreground} />
            </Pressable>
          ),
        }}
      />
    );
  }

  return (
    <>
      {/* hidesSharedBackground drops the iOS 26 glass capsule behind the title. */}
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.View hidesSharedBackground>
          <View style={styles.titleBox}>
            <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
          </View>
        </Stack.Toolbar.View>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="xmark" onPress={handleClose} />
      </Stack.Toolbar>
    </>
  );
}

const styles = StyleSheet.create({
  // Toolbar views need one child with explicit width/height; centering
  // vertically inside it keeps the text on the bar's middle line.
  titleBox: {
    width: 200,
    height: 36,
    justifyContent: 'center',
  },
  title: {
    fontSize: 21,
    fontFamily: fonts.semibold,
    letterSpacing: -0.3,
  },
});
