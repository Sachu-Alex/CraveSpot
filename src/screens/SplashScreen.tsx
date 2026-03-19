import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Colors, FontSize, FontWeight } from '../constants/theme';

const { width, height } = Dimensions.get('window');

// Floating food emoji particles
const PARTICLES = [
  { emoji: '🍜', x: 0.12, delay: 0 },
  { emoji: '🌮', x: 0.78, delay: 300 },
  { emoji: '🍕', x: 0.45, delay: 600 },
  { emoji: '🍛', x: 0.22, delay: 200 },
  { emoji: '☕', x: 0.65, delay: 450 },
  { emoji: '🥘', x: 0.88, delay: 150 },
  { emoji: '🍱', x: 0.05, delay: 700 },
  { emoji: '🧆', x: 0.55, delay: 350 },
];

interface Particle {
  emoji: string;
  x: number;
  delay: number;
}

function FloatingParticle({ particle }: { particle: Particle }) {
  const translateY = useRef(new Animated.Value(height + 40)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const duration = 4000 + Math.random() * 2000;
    const startDelay = particle.delay + Math.random() * 500;

    Animated.loop(
      Animated.sequence([
        Animated.delay(startDelay),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -80,
            duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(opacity, { toValue: 0.7, duration: 600, useNativeDriver: true }),
            Animated.delay(duration - 1200),
            Animated.timing(opacity, { toValue: 0, duration: 600, useNativeDriver: true }),
          ]),
          Animated.timing(rotate, {
            toValue: 1,
            duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(translateY, { toValue: height + 40, duration: 0, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const spin = rotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.Text
      style={[
        styles.particle,
        {
          left: particle.x * width,
          transform: [{ translateY }, { rotate: spin }],
          opacity,
        },
      ]}
    >
      {particle.emoji}
    </Animated.Text>
  );
}

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  // Logo animations
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(20)).current;
  const dotScale = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.5)).current;
  const ringOpacity = useRef(new Animated.Value(0.8)).current;
  const exitOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Ring pulse
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(ringScale, { toValue: 1.4, duration: 1000, useNativeDriver: true }),
          Animated.timing(ringOpacity, { toValue: 0, duration: 1000, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(ringScale, { toValue: 0.5, duration: 0, useNativeDriver: true }),
          Animated.timing(ringOpacity, { toValue: 0.8, duration: 0, useNativeDriver: true }),
        ]),
      ])
    ).start();

    // Sequence: logo → tagline → navigate
    Animated.sequence([
      // Logo entrance
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          damping: 12,
          stiffness: 180,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(dotScale, {
          toValue: 1,
          damping: 10,
          stiffness: 200,
          delay: 200,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(200),
      // Tagline entrance
      Animated.parallel([
        Animated.timing(taglineOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(taglineY, { toValue: 0, damping: 15, useNativeDriver: true }),
      ]),
      Animated.delay(1200),
      // Exit fade
      Animated.timing(exitOpacity, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start(() => onFinish());
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: exitOpacity }]}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#1A0A00', '#3D1500', '#FF6B35', '#FF8C5A']}
        locations={[0, 0.3, 0.75, 1]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Floating particles */}
      {PARTICLES.map((p, i) => (
        <FloatingParticle key={i} particle={p} />
      ))}

      {/* Glow ring behind logo */}
      <Animated.View
        style={[
          styles.glowRing,
          { transform: [{ scale: ringScale }], opacity: ringOpacity },
        ]}
      />

      {/* Logo group */}
      <Animated.View
        style={[styles.logoGroup, { transform: [{ scale: logoScale }], opacity: logoOpacity }]}
      >
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Text style={styles.iconEmoji}>🍽️</Text>
          <Animated.View style={[styles.dot, { transform: [{ scale: dotScale }] }]} />
        </View>

        {/* Brand name */}
        <Text style={styles.brand}>
          Crave<Text style={styles.brandAccent}>Spot</Text>
        </Text>
      </Animated.View>

      {/* Tagline */}
      <Animated.View style={{ opacity: taglineOpacity, transform: [{ translateY: taglineY }] }}>
        <Text style={styles.tagline}>Find what you're craving</Text>
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.dotDot, i === 1 && styles.dotDotActive]} />
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A0A00',
  },
  particle: {
    position: 'absolute',
    fontSize: 28,
  },
  glowRing: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: 'rgba(255,107,53,0.5)',
    backgroundColor: 'transparent',
  },
  logoGroup: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  iconEmoji: {
    fontSize: 52,
  },
  dot: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.accent,
    borderWidth: 2,
    borderColor: '#1A0A00',
  },
  brand: {
    fontSize: 42,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    letterSpacing: -1,
  },
  brandAccent: {
    color: Colors.accent,
  },
  tagline: {
    fontSize: FontSize.lg,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    fontWeight: FontWeight.medium,
    letterSpacing: 0.5,
    marginBottom: 20,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dotDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotDotActive: {
    width: 20,
    backgroundColor: Colors.accent,
  },
});
