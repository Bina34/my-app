// app/_hooks/useResponsive.ts

import { Dimensions, useWindowDimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Типы размеров экрана
export type ScreenSize = 'small' | 'medium' | 'large';

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  // Определение размера экрана
  const getScreenSize = (): ScreenSize => {
    if (width < 600) return 'small';      // Смартфон
    if (width < 1024) return 'medium';    // Планшет
    return 'large';                        // Большой планшет/десктоп
  };

  const screenSize = getScreenSize();
  const isMobile = screenSize === 'small';
  const isTablet = screenSize === 'medium';
  const isDesktop = screenSize === 'large';

  // Адаптивные размеры
  const spacing = {
    xs: isMobile ? 4 : 8,
    sm: isMobile ? 8 : 12,
    md: isMobile ? 12 : 16,
    lg: isMobile ? 16 : 24,
    xl: isMobile ? 20 : 32,
  };

  const fontSize = {
    xs: isMobile ? 10 : 12,
    sm: isMobile ? 12 : 14,
    md: isMobile ? 14 : 16,
    lg: isMobile ? 16 : 20,
    xl: isMobile ? 18 : 24,
  };

  const borderRadius = {
    sm: isMobile ? 4 : 6,
    md: isMobile ? 8 : 12,
    lg: isMobile ? 12 : 16,
  };

  return {
    width,
    height,
    screenSize,
    isMobile,
    isTablet,
    isDesktop,
    spacing,
    fontSize,
    borderRadius,
  };
};