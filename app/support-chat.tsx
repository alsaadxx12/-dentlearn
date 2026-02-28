import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { collection, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Linking,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../constants/i18n';
import { BorderRadius, FontSize, Spacing, useTheme } from '../constants/theme';
import { db } from '../firebase';

interface ChatMessage {
    id: string;
    text: string;
    sender: 'user' | 'support';
    time: string;
}

interface SupportNumber {
    id: string;
    name: string;
    phone: string;
}

const initialMessages: ChatMessage[] = [
    { id: '1', text: 'مرحباً بك في خدمة دعم طب الأسنان! 🦷\nكيف يمكنني مساعدتك اليوم؟', sender: 'support', time: '10:00' },
    { id: '2', text: 'فريق الدعم متاح على مدار الساعة للإجابة على استفساراتك.\nيمكنك أيضاً التواصل معنا عبر الواتساب 👇', sender: 'support', time: '10:00' },
];

export default function SupportChat() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { colors } = useTheme();
    const { t } = useI18n();
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [text, setText] = useState('');
    const [supportNumbers, setSupportNumbers] = useState<SupportNumber[]>([]);
    const flatListRef = useRef<FlatList>(null);

    // Load support numbers from Firestore
    useEffect(() => {
        const ref = collection(db, 'settings');
        const unsub = onSnapshot(ref, (snap) => {
            const settingsDoc = snap.docs.find(d => d.id === 'support');
            if (settingsDoc) {
                const data = settingsDoc.data();
                setSupportNumbers(data.whatsappNumbers || []);
            }
        });
        return () => unsub();
    }, []);

    const openWhatsApp = (phone: string) => {
        const cleaned = phone.replace(/\s+/g, '').replace(/^0/, '964');
        const url = `https://wa.me/${cleaned}`;
        Linking.openURL(url);
    };

    const sendMessage = () => {
        if (!text.trim()) return;
        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            text: text.trim(),
            sender: 'user',
            time: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, userMsg]);
        setText('');

        setTimeout(() => {
            const reply: ChatMessage = {
                id: (Date.now() + 1).toString(),
                text: 'شكراً لتواصلك معنا. سيقوم فريق الدعم بالرد عليك قريباً. يمكنك أيضاً التواصل عبر الواتساب للحصول على رد أسرع.',
                sender: 'support',
                time: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages(prev => [...prev, reply]);
        }, 1500);
    };

    const renderMessage = ({ item }: { item: ChatMessage }) => {
        const isUser = item.sender === 'user';
        return (
            <View style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowSupport]}>
                {!isUser && (
                    <View style={[styles.supportAvatar, { backgroundColor: colors.primary + '15' }]}>
                        <Ionicons name="headset" size={16} color={colors.primary} />
                    </View>
                )}
                <View style={[
                    styles.msgBubble,
                    isUser
                        ? { backgroundColor: colors.primary, borderBottomLeftRadius: BorderRadius.lg }
                        : { backgroundColor: colors.card, borderBottomRightRadius: BorderRadius.lg },
                ]}>
                    <Text style={[styles.msgText, { color: isUser ? '#FFF' : colors.text }]}>{item.text}</Text>
                    <Text style={[styles.msgTime, { color: isUser ? 'rgba(255,255,255,0.6)' : colors.textMuted }]}>{item.time}</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient colors={['#00B894', '#00CEC9']} style={[styles.headerGrad, { paddingTop: insets.top + 10 }]}>
                <View style={styles.headerRow}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-forward" size={22} color="#FFF" />
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>{t('supportChat')}</Text>
                        <View style={styles.onlineRow}>
                            <View style={styles.onlineDot} />
                            <Text style={styles.onlineText}>متصل الآن</Text>
                        </View>
                    </View>
                    <View style={styles.headerAvatar}>
                        <Ionicons name="headset" size={20} color="#FFF" />
                    </View>
                </View>
            </LinearGradient>

            {/* WhatsApp Support Numbers */}
            {supportNumbers.length > 0 && (
                <View style={[styles.whatsappBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                    <Text style={[styles.whatsappTitle, { color: colors.text }]}>📱 تواصل عبر الواتساب</Text>
                    <View style={styles.whatsappList}>
                        {supportNumbers.map((num, i) => (
                            <TouchableOpacity
                                key={i}
                                style={styles.whatsappBtn}
                                onPress={() => openWhatsApp(num.phone)}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['#25D366', '#128C7E']}
                                    style={styles.whatsappGrad}
                                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                >
                                    <Ionicons name="logo-whatsapp" size={16} color="#FFF" />
                                    <Text style={styles.whatsappBtnText}>{num.name}</Text>
                                    <Text style={styles.whatsappPhone}>{num.phone}</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            )}

            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.chatList}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 8 }]}>
                    <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
                        <TextInput
                            style={[styles.input, { color: colors.text }]}
                            value={text}
                            onChangeText={setText}
                            placeholder={t('typeMessage')}
                            placeholderTextColor={colors.textMuted}
                            multiline
                        />
                    </View>
                    <TouchableOpacity
                        style={[styles.sendBtn, { opacity: text.trim() ? 1 : 0.4 }]}
                        onPress={sendMessage}
                        disabled={!text.trim()}
                        activeOpacity={0.7}
                    >
                        <LinearGradient colors={['#00B894', '#00CEC9']} style={styles.sendGrad}>
                            <Ionicons name="send" size={18} color="#FFF" />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerGrad: { paddingBottom: Spacing.lg, paddingHorizontal: Spacing.xl },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    backBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    headerCenter: { alignItems: 'center' },
    headerTitle: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '800' },
    onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
    onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#55E6C1' },
    onlineText: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.xs },
    headerAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },

    // WhatsApp bar
    whatsappBar: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderBottomWidth: 1 },
    whatsappTitle: { fontSize: FontSize.sm, fontWeight: '700', marginBottom: 8 },
    whatsappList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    whatsappBtn: { borderRadius: BorderRadius.lg, overflow: 'hidden' },
    whatsappGrad: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.lg },
    whatsappBtnText: { color: '#FFF', fontSize: FontSize.sm, fontWeight: '700' },
    whatsappPhone: { color: 'rgba(255,255,255,0.8)', fontSize: FontSize.xs, direction: 'ltr' },

    chatList: { padding: Spacing.xl, paddingBottom: Spacing.md },
    msgRow: { marginBottom: Spacing.md, flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
    msgRowUser: { justifyContent: 'flex-end' },
    msgRowSupport: { justifyContent: 'flex-start' },
    supportAvatar: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    msgBubble: { maxWidth: '75%', borderRadius: BorderRadius.lg, padding: Spacing.md, paddingBottom: Spacing.sm },
    msgText: { fontSize: FontSize.md, lineHeight: 22 },
    msgTime: { fontSize: FontSize.xs - 1, marginTop: 4, textAlign: 'left' },
    inputBar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, borderTopWidth: 1, gap: Spacing.sm },
    inputWrap: { flex: 1, borderRadius: BorderRadius.xl, borderWidth: 1, paddingHorizontal: Spacing.lg, minHeight: 44, justifyContent: 'center' },
    input: { fontSize: FontSize.md, textAlign: 'right', maxHeight: 100, paddingVertical: Spacing.sm },
    sendBtn: {},
    sendGrad: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
});
