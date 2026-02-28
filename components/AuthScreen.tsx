import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from 'firebase/auth';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useI18n } from '../constants/i18n';
import { BorderRadius, FontSize, Spacing, useTheme } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { auth } from '../firebase';

const { height } = Dimensions.get('window');

interface Props {
    onAuthenticated: () => void;
}

type AuthMode = 'login' | 'register';

export default function AuthScreen({ onAuthenticated }: Props) {
    const { colors } = useTheme();
    const { t, lang } = useI18n();
    const { login } = useCart();
    const [mode, setMode] = useState<AuthMode>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const headerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(headerAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
    }, []);

    const handleEmailAuth = async () => {
        if (!email || !password) return;
        setLoading(true);
        setError('');
        try {
            if (mode === 'login') {
                const cred = await signInWithEmailAndPassword(auth, email, password);
                // Sync user to Firestore
                const { doc, setDoc, getDoc } = await import('firebase/firestore');
                const { db } = await import('../firebase');
                const userRef = doc(db, 'users', cred.user.uid);
                const userDoc = await getDoc(userRef);
                if (!userDoc.exists()) {
                    await setDoc(userRef, {
                        name: cred.user.displayName || email.split('@')[0],
                        email: cred.user.email || email,
                        phone: '',
                        role: 'user',
                        isBanned: false,
                        walletBalance: 0,
                        createdAt: new Date(),
                    });
                }
                const userData = userDoc.exists() ? userDoc.data() : {};
                login({
                    id: cred.user.uid,
                    name: userData?.name || cred.user.displayName || email.split('@')[0],
                    email: cred.user.email || email,
                    phone: userData?.phone || '',
                    avatar: '🧑‍⚕️',
                    photoURL: userData?.photoURL || cred.user.photoURL || '',
                });
                onAuthenticated();
            } else {
                if (!name) return;
                const cred = await createUserWithEmailAndPassword(auth, email, password);
                // Create user in Firestore
                const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
                const { db } = await import('../firebase');
                await setDoc(doc(db, 'users', cred.user.uid), {
                    name: name,
                    email: cred.user.email || email,
                    phone: phone,
                    role: 'user',
                    isBanned: false,
                    walletBalance: 0,
                    createdAt: serverTimestamp(),
                });
                login({
                    id: cred.user.uid,
                    name: name,
                    email: cred.user.email || email,
                    phone: phone,
                    avatar: '🧑‍⚕️',
                });
                onAuthenticated();
            }
        } catch (err: any) {
            const code = err?.code || '';
            if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
                setError(t('noAccount'));
            } else if (code === 'auth/email-already-in-use') {
                setError(t('emailExists'));
            } else if (code === 'auth/wrong-password') {
                setError(t('loginError'));
            } else {
                setError(mode === 'login' ? t('loginError') : t('registerError'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView style={{ flex: 1, backgroundColor: colors.background }} bounces={false}>
                {/* Header */}
                <Animated.View style={{ opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }] }}>
                    <LinearGradient colors={['#00B894', '#00CEC9']} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                        <View style={styles.headerCircle1} />
                        <View style={styles.headerCircle2} />
                        <Text style={styles.headerEmoji}>🦷</Text>
                        <Text style={styles.headerTitle}>DentLearn</Text>
                        <Text style={styles.headerSub}>
                            {mode === 'register' ? t('joinUs') : t('welcomeBack')}
                        </Text>
                    </LinearGradient>
                </Animated.View>

                <View style={styles.formContainer}>
                    {/* Error */}
                    {error ? (
                        <View style={styles.errorContainer}>
                            <Ionicons name="alert-circle" size={18} color="#FF6B6B" />
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    ) : null}

                    {/* Register: Name */}
                    {mode === 'register' && (
                        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Ionicons name="person-outline" size={18} color={colors.primary} />
                            <TextInput
                                style={[styles.input, { color: colors.text }]}
                                placeholder={t('fullName')}
                                placeholderTextColor={colors.textMuted}
                                value={name}
                                onChangeText={setName}
                            />
                        </View>
                    )}

                    {/* Email Input */}
                    <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Ionicons name="mail-outline" size={18} color={colors.primary} />
                        <TextInput
                            style={[styles.input, { color: colors.text }]}
                            placeholder={t('enterEmail')}
                            placeholderTextColor={colors.textMuted}
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    {/* Password Input */}
                    <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
                        <TextInput
                            style={[styles.input, { color: colors.text }]}
                            placeholder={t('enterPassword')}
                            placeholderTextColor={colors.textMuted}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textMuted} />
                        </TouchableOpacity>
                    </View>

                    {/* Register: Phone */}
                    {mode === 'register' && (
                        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Ionicons name="call-outline" size={18} color={colors.primary} />
                            <TextInput
                                style={[styles.input, { color: colors.text }]}
                                placeholder={t('enterPhone')}
                                placeholderTextColor={colors.textMuted}
                                value={phone}
                                onChangeText={setPhone}
                                keyboardType="phone-pad"
                            />
                        </View>
                    )}

                    {/* Action Button */}
                    <TouchableOpacity onPress={handleEmailAuth} disabled={loading}>
                        <LinearGradient colors={['#00B894', '#00CEC9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.actionBtn, loading && { opacity: 0.7 }]}>
                            {loading ? (
                                <ActivityIndicator color="#FFF" size="small" />
                            ) : (
                                <Text style={styles.actionText}>
                                    {mode === 'login' ? t('login') : t('createAccount')}
                                </Text>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Toggle Mode */}
                    <View style={styles.toggleRow}>
                        <Text style={[styles.toggleText, { color: colors.textMuted }]}>
                            {mode === 'register' ? t('alreadyHaveAccount') : t('dontHaveAccount')}
                        </Text>
                        <TouchableOpacity onPress={() => { setMode(mode === 'register' ? 'login' : 'register'); setError(''); }}>
                            <Text style={[styles.toggleLink, { color: colors.primary }]}>
                                {mode === 'register' ? t('login') : t('register')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    header: { height: height * 0.38, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    headerCircle1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.06)', top: -40, right: -50 },
    headerCircle2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.04)', bottom: 20, left: -40 },
    headerEmoji: { fontSize: 60, marginBottom: Spacing.md },
    headerTitle: { color: '#FFF', fontSize: FontSize.hero, fontWeight: '900', letterSpacing: 1 },
    headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: FontSize.lg, marginTop: Spacing.xs },
    formContainer: { padding: Spacing.xxl, paddingTop: Spacing.xxxl },
    errorContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: Spacing.md, borderRadius: BorderRadius.lg, marginBottom: Spacing.lg, borderWidth: 1, borderColor: 'rgba(255,107,107,0.3)', backgroundColor: 'rgba(255,107,107,0.08)' },
    errorText: { color: '#FF6B6B', fontSize: FontSize.sm, fontWeight: '600', flex: 1 },
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.xl, borderWidth: 1, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, marginBottom: Spacing.lg, gap: Spacing.md },
    input: { flex: 1, fontSize: FontSize.md, textAlign: 'center' },
    actionBtn: { borderRadius: BorderRadius.xl, paddingVertical: Spacing.md + 4, alignItems: 'center', marginTop: Spacing.sm },
    actionText: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '700' },
    toggleRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.xs, marginTop: Spacing.xxl },
    toggleText: { fontSize: FontSize.md },
    toggleLink: { fontSize: FontSize.md, fontWeight: '700' },
});
