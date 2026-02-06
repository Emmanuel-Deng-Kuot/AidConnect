import { Animated } from "react-native";

export const fadeIn = (
  animatedValue: Animated.Value,
  duration: number = 600,
  delay: number = 0,
): Animated.CompositeAnimation => {
  return Animated.timing(animatedValue, {
    toValue: 1,
    duration,
    delay,
    useNativeDriver: true,
  });
};

export const fadeOut = (
  animatedValue: Animated.Value,
  duration: number = 400,
  delay: number = 0,
): Animated.CompositeAnimation => {
  return Animated.timing(animatedValue, {
    toValue: 0,
    duration,
    delay,
    useNativeDriver: true,
  });
};
