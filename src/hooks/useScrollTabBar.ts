import { useRef, useCallback } from 'react';
import { NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SHADOW } from '@/src/utils/theme';

export function useScrollTabBar() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const lastScrollY = useRef(0);
  const isTabBarVisible = useRef(true);

  const getTabBarStyle = useCallback(() => ({
    backgroundColor: '#FFFFFF',
    borderTopColor: '#E0E0E0',
    borderTopWidth: 0.5,
    height: 62 + insets.bottom,
    paddingBottom: 8 + insets.bottom,
    paddingTop: 6,
    ...SHADOW.md,
  }), [insets.bottom]);

  useFocusEffect(
    useCallback(() => {
      isTabBarVisible.current = true;
      lastScrollY.current = 0;
      navigation.setOptions({ tabBarStyle: getTabBarStyle() });
    }, [navigation, getTabBarStyle])
  );

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentY = e.nativeEvent.contentOffset.y;
    const diff = currentY - lastScrollY.current;

    if (diff > 5 && currentY > 30 && isTabBarVisible.current) {
      isTabBarVisible.current = false;
      navigation.setOptions({ tabBarStyle: { display: 'none' } });
    } else if (diff < -5 && !isTabBarVisible.current) {
      isTabBarVisible.current = true;
      navigation.setOptions({ tabBarStyle: getTabBarStyle() });
    }

    lastScrollY.current = currentY;
  }, [navigation, getTabBarStyle]);

  return { handleScroll };
}
