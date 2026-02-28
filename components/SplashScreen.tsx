import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');

interface Props {
    onFinish: () => void;
}

export default function SplashScreenComponent({ onFinish }: Props) {
    const logoScale = useRef(new Animated.Value(0)).current;
    const logoRotate = useRef(new Animated.Value(0)).current;
    const textOpacity = useRef(new Animated.Value(0)).current;
    const textTranslate = useRef(new Animated.Value(30)).current;
    const subtitleOpacity = useRef(new Animated.Value(0)).current;
    const circle1 = useRef(new Animated.Value(0)).current;
    const circle2 = useRef(new Animated.Value(0)).current;
    const dot1 = useRef(new Animated.Value(0)).current;
    const dot2 = useRef(new Animated.Value(0)).current;
    const dot3 = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.parallel([
                Animated.spring(logoScale, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }),
                Animated.timing(logoRotate, { toValue: 1, duration: 800, useNativeDriver: true }),
                Animated.timing(circle1, { toValue: 1, duration: 600, useNativeDriver: true }),
                Animated.timing(circle2, { toValue: 1, duration: 800, useNativeDriver: true }),
            ]),
            Animated.parallel([
                Animated.timing(textOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.timing(textTranslate, { toValue: 0, duration: 500, useNativeDriver: true }),
            ]),
            Animated.timing(subtitleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
            Animated.stagger(200, [
                Animated.timing(dot1, { toValue: 1, duration: 300, useNativeDriver: true }),
                Animated.timing(dot2, { toValue: 1, duration: 300, useNativeDriver: true }),
                Animated.timing(dot3, { toValue: 1, duration: 300, useNativeDriver: true }),
            ]),
        ]).start();

        const timer = setTimeout(onFinish, 3000);
        return () => clearTimeout(timer);
    }, []);

    const spin = logoRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

    return (
        <LinearGradient colors={['#00B894', '#00CEC9']} style={styles.container} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            {/* Background circles */}
            <Animated.View style={[styles.bgCircle1, { transform: [{ scale: circle1 }], opacity: circle1 }]} />
            <Animated.View style={[styles.bgCircle2, { transform: [{ scale: circle2 }], opacity: circle2 }]} />

            {/* Logo */}
            <Animated.View style={[styles.logoContainer, { transform: [{ scale: logoScale }, { rotate: spin }] }]}>
                <View style={styles.logoBg}>
                    <Text style={styles.logoEmoji}>🦷</Text>
                </View>
            </Animated.View>

            {/* Title */}
            <Animated.View style={{ opacity: textOpacity, transform: [{ translateY: textTranslate }] }}>
                <Text style={styles.title}>DentLearn</Text>
            </Animated.View>

            <Animated.View style={{ opacity: subtitleOpacity }}>
                <Text style={styles.subtitle}>تعلم طب الأسنان بسهولة</Text>
            </Animated.View>

            {/* Loading dots */}
            <View style={styles.dotsRow}>
                {[dot1, dot2, dot3].map((dot, i) => (
                    <Animated.View key={i} style={[styles.dot, { opacity: dot, transform: [{ scale: dot }] }]} />
                ))}
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    bgCircle1: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(255,255,255,0.06)', top: height * 0.1, right: -80 },
    bgCircle2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.04)', bottom: height * 0.15, left: -60 },
    logoContainer: { marginBottom: 20 },
    logoBg: { width: 100, height: 100, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    logoEmoji: { fontSize: 50 },
    title: { color: '#FFF', fontSize: 38, fontWeight: '900', letterSpacing: 1 },
    subtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 16, marginTop: 8 },
    dotsRow: { flexDirection: 'row', gap: 8, marginTop: 40 },
    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.6)' },
});
