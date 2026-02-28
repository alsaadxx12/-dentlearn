import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Clipboard,
    Image,
    Linking,
    Modal,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../../constants/i18n';
import { BorderRadius, FontSize, Shadow, Spacing, useTheme } from '../../constants/theme';
import { useCart } from '../../context/CartContext';

const MASTER_CARD_NUMBER = '5425 2334 1234 5678';
const WHATSAPP_NUMBER = '+9647700000000';
const CONTACT_PHONE = '07700000000';
const CONTACT_PHONE2 = '07800000000';

type PaymentMethod = 'master' | 'zaincash';

// Format number with commas
const formatWithCommas = (value: string): string => {
    const num = value.replace(/[^0-9]/g, '');
    if (!num) return '';
    return parseInt(num).toLocaleString('en-US');
};

const parseFormattedAmount = (value: string): number => {
    return parseFloat(value.replace(/,/g, '')) || 0;
};

export default function WalletScreen() {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { t } = useI18n();
    const { walletBalance, walletTransactions, deposit, withdraw, refreshWallet } = useCart();
    const [amount, setAmount] = useState('');
    const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
    const [showMethodSheet, setShowMethodSheet] = useState(false);
    const [showCardModal, setShowCardModal] = useState(false);
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
    const [copied, setCopied] = useState(false);
    const [receiptImage, setReceiptImage] = useState<string | null>(null);
    const [depositConfirmed, setDepositConfirmed] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [previewReceiptImage, setPreviewReceiptImage] = useState<string | null>(null);

    // Format date as numbers only
    const formatDateNumeric = (date: Date) => {
        const d = String(date.getDate()).padStart(2, '0');
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const y = date.getFullYear();
        const h = String(date.getHours()).padStart(2, '0');
        const min = String(date.getMinutes()).padStart(2, '0');
        return `${d}/${m}/${y} ${h}:${min}`;
    };

    // Animation for card fade-out / success fade-in
    const cardFade = useRef(new Animated.Value(1)).current;
    const successFade = useRef(new Animated.Value(0)).current;

    const handleAmountChange = (text: string) => {
        setAmount(formatWithCommas(text));
    };

    const handleQuickAmount = (a: number) => {
        setAmount(formatWithCommas(a.toString()));
    };

    const handleAction = () => {
        const num = parseFormattedAmount(amount);
        if (isNaN(num) || num <= 0) {
            Alert.alert('خطأ', 'أدخل مبلغ صالح');
            return;
        }
        setShowMethodSheet(true);
    };

    const selectMethod = (method: PaymentMethod) => {
        setSelectedMethod(method);
        setShowMethodSheet(false);
        setDepositConfirmed(false);
        setReceiptImage(null);
        cardFade.setValue(1);
        successFade.setValue(0);
        setShowCardModal(true);
    };

    const pickReceipt = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                quality: 0.7,
                allowsEditing: false,
            });
            if (!result.canceled && result.assets.length > 0) {
                setReceiptImage(result.assets[0].uri);
            }
        } catch {
            Alert.alert('خطأ', 'لم يتم اختيار الصورة');
        }
    };

    const confirmPayment = async () => {
        if (!receiptImage) {
            Alert.alert('تنبيه', 'يرجى إرفاق إشعار التحويل أولاً');
            return;
        }
        const num = parseFormattedAmount(amount);

        // Upload receipt image to Firebase Storage
        let receiptUrl = receiptImage;
        try {
            const { ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
            const { storage } = await import('../../firebase');
            const fileName = `receipts/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
            const storageRef = ref(storage, fileName);

            // Convert image URI to blob using XHR (works on iOS unlike fetch)
            const blob: Blob = await new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.onload = () => resolve(xhr.response);
                xhr.onerror = () => reject(new Error('XHR failed'));
                xhr.responseType = 'blob';
                xhr.open('GET', receiptImage!, true);
                xhr.send(null);
            });
            await uploadBytes(storageRef, blob);
            receiptUrl = await getDownloadURL(storageRef);
        } catch (err) {
            console.log('Upload failed, using local URI:', err);
        }

        if (mode === 'deposit') {
            deposit(num, receiptUrl || undefined);
        } else {
            const success = withdraw(num);
            if (!success) {
                Alert.alert('خطأ', 'الرصيد غير كافي');
                setShowCardModal(false);
                return;
            }
        }

        // Animate: card fades out, success fades in
        setDepositConfirmed(true);
        Animated.parallel([
            Animated.timing(cardFade, { toValue: 0, duration: 400, useNativeDriver: true }),
            Animated.timing(successFade, { toValue: 1, duration: 500, delay: 200, useNativeDriver: true }),
        ]).start();

        // Auto close after 3 seconds
        setTimeout(() => {
            setShowCardModal(false);
            setAmount('');
            setReceiptImage(null);
            setDepositConfirmed(false);
            cardFade.setValue(1);
            successFade.setValue(0);
        }, 4000);
    };

    const copyCardNumber = () => {
        if (Platform.OS === 'web') {
            navigator.clipboard?.writeText(MASTER_CARD_NUMBER.replace(/\s/g, ''));
        } else {
            Clipboard.setString(MASTER_CARD_NUMBER.replace(/\s/g, ''));
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient colors={['#00B894', '#00CEC9']} style={[styles.header, { paddingTop: insets.top + 8 }]}>
                <Text style={styles.headerTitle}>{t('myWallet')}</Text>

                <View style={styles.balanceCard}>
                    <Text style={styles.balanceLabel}>{t('balance')}</Text>
                    <Text style={styles.balanceAmount}>{walletBalance.toLocaleString()}</Text>
                    <Text style={styles.currencyLabel}>د.ع</Text>
                    <View style={styles.balanceActions}>
                        <TouchableOpacity style={[styles.balanceBtn, mode === 'deposit' && styles.balanceBtnActive]} onPress={() => setMode('deposit')}>
                            <Ionicons name="arrow-down-circle" size={18} color={mode === 'deposit' ? '#00B894' : 'rgba(255,255,255,0.6)'} />
                            <Text style={[styles.balanceBtnText, mode === 'deposit' && styles.balanceBtnTextActive]}>{t('deposit')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.balanceBtn, mode === 'withdraw' && styles.balanceBtnActive]} onPress={() => setMode('withdraw')}>
                            <Ionicons name="arrow-up-circle" size={18} color={mode === 'withdraw' ? '#00B894' : 'rgba(255,255,255,0.6)'} />
                            <Text style={[styles.balanceBtnText, mode === 'withdraw' && styles.balanceBtnTextActive]}>{t('withdraw')}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); refreshWallet(); setTimeout(() => setRefreshing(false), 1000); }} colors={['#00B894']} tintColor="#00B894" />}
            >
                <View style={[styles.amountCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.amountLabel, { color: colors.text }]}>
                        {mode === 'deposit' ? t('deposit') : t('withdraw')}
                    </Text>
                    <View style={[styles.amountInput, { backgroundColor: colors.cardLight, borderColor: colors.border }]}>
                        <Text style={[styles.currency, { color: colors.primary }]}>د.ع</Text>
                        <TextInput
                            style={[styles.amountField, { color: colors.text }]}
                            placeholder="0"
                            placeholderTextColor={colors.textMuted}
                            value={amount}
                            onChangeText={handleAmountChange}
                            keyboardType="number-pad"
                        />
                    </View>
                    <View style={styles.quickAmounts}>
                        {[5000, 10000, 25000, 50000].map(a => (
                            <TouchableOpacity key={a} style={[styles.quickBtn, { backgroundColor: colors.cardLight }]} onPress={() => handleQuickAmount(a)}>
                                <Text style={[styles.quickText, { color: colors.primary }]}>{(a / 1000).toFixed(0)}K</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <TouchableOpacity onPress={handleAction}>
                        <LinearGradient colors={['#00B894', '#00CEC9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.actionBtn}>
                            <Text style={styles.actionBtnText}>{t('confirm')}</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                <Text style={[styles.historyTitle, { color: colors.text }]}>{t('transactionHistory')}</Text>
                {walletTransactions.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="receipt-outline" size={48} color={colors.textMuted} />
                        <Text style={[styles.emptyText, { color: colors.textMuted }]}>{t('noTransactions')}</Text>
                    </View>
                ) : (
                    walletTransactions.map(tx => (
                        <View key={tx.id} style={[styles.txItem, { backgroundColor: colors.card }]}>
                            <View style={[styles.txIcon, { backgroundColor: tx.type === 'deposit' ? colors.success + '15' : tx.type === 'purchase' ? colors.primary + '15' : colors.secondary + '15' }]}>
                                <Ionicons
                                    name={tx.type === 'deposit' ? 'arrow-down-circle' : tx.type === 'purchase' ? 'cart' : 'arrow-up-circle'}
                                    size={22}
                                    color={tx.type === 'deposit' ? colors.success : tx.type === 'purchase' ? colors.primary : colors.secondary}
                                />
                            </View>
                            <View style={styles.txInfo}>
                                <Text style={[styles.txType, { color: colors.text }]}>
                                    {tx.type === 'deposit' ? t('deposit') : tx.type === 'purchase' ? 'شراء' : t('withdraw')}
                                </Text>
                                <Text style={[styles.txDate, { color: colors.textMuted }]}>
                                    {formatDateNumeric(tx.date)}
                                </Text>
                                {tx.status === 'pending' && (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                                        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#F39C12' }} />
                                        <Text style={{ fontSize: 11, color: '#F39C12', fontWeight: '600' }}>بانتظار الموافقة</Text>
                                    </View>
                                )}
                                {tx.status === 'approved' && tx.type !== 'purchase' && (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                                        <Ionicons name="checkmark-circle" size={12} color={colors.success} />
                                        <Text style={{ fontSize: 11, color: colors.success, fontWeight: '600' }}>تمت الموافقة</Text>
                                    </View>
                                )}
                                {tx.status === 'rejected' && (
                                    <View style={{ marginTop: 4 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                            <Ionicons name="close-circle" size={12} color="#E74C3C" />
                                            <Text style={{ fontSize: 11, color: '#E74C3C', fontWeight: '600' }}>مرفوض</Text>
                                        </View>
                                        {tx.rejectionReason ? (
                                            <Text style={{ fontSize: 10, color: '#E74C3C', marginTop: 2, opacity: 0.8 }}>
                                                السبب: {tx.rejectionReason}
                                            </Text>
                                        ) : null}
                                    </View>
                                )}
                            </View>
                            {tx.receiptImage ? (
                                <TouchableOpacity onPress={() => setPreviewReceiptImage(tx.receiptImage || null)}>
                                    <Image source={{ uri: tx.receiptImage }} style={{ width: 40, height: 40, borderRadius: 8, marginRight: 8 }} />
                                </TouchableOpacity>
                            ) : null}
                            <Text style={[styles.txAmount, { color: tx.type === 'deposit' ? colors.success : tx.type === 'purchase' ? colors.primary : colors.secondary }]}>
                                {tx.type === 'deposit' ? '+' : '-'}{tx.amount.toLocaleString()} د.ع
                            </Text>
                        </View>
                    ))
                )}
                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Payment Method Bottom Sheet */}
            <Modal visible={showMethodSheet} transparent animationType="slide" onRequestClose={() => setShowMethodSheet(false)}>
                <TouchableOpacity style={styles.sheetOverlay} activeOpacity={1} onPress={() => setShowMethodSheet(false)}>
                    <View style={[styles.sheet, { backgroundColor: colors.backgroundLight }]}>
                        <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
                        <Text style={[styles.sheetTitle, { color: colors.text }]}>
                            اختر طريقة {mode === 'deposit' ? 'الإيداع' : 'السحب'}
                        </Text>
                        <Text style={[styles.sheetAmount, { color: colors.primary }]}>
                            {parseFormattedAmount(amount).toLocaleString()} د.ع
                        </Text>

                        <TouchableOpacity style={[styles.methodCard, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => selectMethod('master')}>
                            <LinearGradient colors={['#1A1F71', '#2C3E9C']} style={styles.methodIcon}>
                                <Text style={styles.methodEmoji}>💳</Text>
                            </LinearGradient>
                            <View style={styles.methodInfo}>
                                <Text style={[styles.methodName, { color: colors.text }]}>ماستر كارد</Text>
                                <Text style={[styles.methodSub, { color: colors.textMuted }]}>تحويل عبر البطاقة المصرفية</Text>
                            </View>
                            <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.methodCard, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => selectMethod('zaincash')}>
                            <LinearGradient colors={['#00B894', '#00CEC9']} style={styles.methodIcon}>
                                <Text style={styles.methodEmoji}>📱</Text>
                            </LinearGradient>
                            <View style={styles.methodInfo}>
                                <Text style={[styles.methodName, { color: colors.text }]}>زين كاش</Text>
                                <Text style={[styles.methodSub, { color: colors.textMuted }]}>تحويل عبر محفظة زين كاش</Text>
                            </View>
                            <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Card Details Modal */}
            <Modal visible={showCardModal} transparent animationType="slide" onRequestClose={() => { if (!depositConfirmed) setShowCardModal(false); }}>
                <View style={styles.sheetOverlay}>
                    <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => { if (!depositConfirmed) setShowCardModal(false); }} />
                    <View style={[styles.cardSheet, { backgroundColor: colors.backgroundLight }]}>
                        <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />

                        <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled bounces contentContainerStyle={{ paddingBottom: 30 }}>
                            {/* Card / Success area */}
                            <View>
                                {/* Card visual - fades out on confirm */}
                                <Animated.View style={{ opacity: cardFade }}>
                                    {!depositConfirmed && (
                                        <>
                                            {selectedMethod === 'master' ? (
                                                <>
                                                    <LinearGradient colors={['#1A1F71', '#2C3E9C', '#4A5BD4']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.creditCard}>
                                                        <View style={styles.cardHeader}>
                                                            <Text style={styles.cardBank}>DentLearn</Text>
                                                            <Text style={styles.cardType}>MASTERCARD</Text>
                                                        </View>
                                                        <View style={styles.cardChip}>
                                                            <View style={styles.chipOuter}>
                                                                <View style={styles.chipInner} />
                                                            </View>
                                                        </View>
                                                        <Text style={styles.cardNumber}>{MASTER_CARD_NUMBER}</Text>
                                                        <View style={styles.cardFooter}>
                                                            <View>
                                                                <Text style={styles.cardLabel}>CARDHOLDER</Text>
                                                                <Text style={styles.cardName}>DENTLEARN ADMIN</Text>
                                                            </View>
                                                            <View style={styles.masterLogo}>
                                                                <View style={[styles.masterCircle, { backgroundColor: '#EB001B' }]} />
                                                                <View style={[styles.masterCircle, { backgroundColor: '#F79E1B', marginLeft: -10 }]} />
                                                            </View>
                                                        </View>
                                                    </LinearGradient>

                                                    <TouchableOpacity style={[styles.copyBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={copyCardNumber}>
                                                        <Ionicons name={copied ? 'checkmark-circle' : 'copy-outline'} size={20} color={copied ? colors.success : colors.primary} />
                                                        <Text style={[styles.copyText, { color: copied ? colors.success : colors.primary }]}>
                                                            {copied ? 'تم النسخ ✓' : 'نسخ رقم البطاقة'}
                                                        </Text>
                                                    </TouchableOpacity>
                                                </>
                                            ) : (
                                                <>
                                                    <LinearGradient colors={['#00B894', '#00CEC9']} style={styles.zainCard}>
                                                        <Text style={styles.zainLogo}>📱 زين كاش</Text>
                                                        <Text style={styles.zainNumber}>{CONTACT_PHONE}</Text>
                                                        <Text style={styles.zainName}>DentLearn</Text>
                                                    </LinearGradient>

                                                    <TouchableOpacity style={[styles.copyBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => {
                                                        if (Platform.OS === 'web') {
                                                            navigator.clipboard?.writeText(CONTACT_PHONE);
                                                        } else {
                                                            Clipboard.setString(CONTACT_PHONE);
                                                        }
                                                        setCopied(true);
                                                        setTimeout(() => setCopied(false), 2000);
                                                    }}>
                                                        <Ionicons name={copied ? 'checkmark-circle' : 'copy-outline'} size={20} color={copied ? colors.success : colors.primary} />
                                                        <Text style={[styles.copyText, { color: copied ? colors.success : colors.primary }]}>
                                                            {copied ? 'تم النسخ ✓' : 'نسخ رقم الحساب'}
                                                        </Text>
                                                    </TouchableOpacity>
                                                </>
                                            )}
                                        </>
                                    )}
                                </Animated.View>

                                {/* Success message - fades in on confirm */}
                                {depositConfirmed && (
                                    <Animated.View style={[styles.successContainer, { opacity: successFade }]}>
                                        <View style={styles.successCircle}>
                                            <Ionicons name="checkmark-circle" size={64} color="#00B894" />
                                        </View>
                                        <Text style={[styles.successTitle, { color: colors.text }]}>تم إرسال طلب الإيداع ✅</Text>
                                        <Text style={[styles.successSub, { color: colors.textSecondary }]}>
                                            سيتم الإيداع خلال 24 ساعة{'\n'}شكراً لتفهمكم 🙏
                                        </Text>
                                        <View style={[styles.successAmountBox, { backgroundColor: colors.primary + '10' }]}>
                                            <Text style={[styles.successAmountLabel, { color: colors.textMuted }]}>المبلغ</Text>
                                            <Text style={[styles.successAmount, { color: colors.primary }]}>
                                                {parseFormattedAmount(amount).toLocaleString()} د.ع
                                            </Text>
                                        </View>
                                    </Animated.View>
                                )}
                            </View>

                            {!depositConfirmed && (
                                <>
                                    {/* Amount */}
                                    <View style={[styles.amountSummary, { backgroundColor: colors.card }]}>
                                        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>المبلغ</Text>
                                        <Text style={[styles.summaryAmount, { color: colors.primary }]}>
                                            {parseFormattedAmount(amount).toLocaleString()} د.ع
                                        </Text>
                                    </View>

                                    {/* Receipt Attachment */}
                                    <TouchableOpacity style={[styles.attachBtn, { backgroundColor: colors.card, borderColor: receiptImage ? colors.success : colors.border }]} onPress={pickReceipt}>
                                        {receiptImage ? (
                                            <View style={styles.attachedRow}>
                                                <Image source={{ uri: receiptImage }} style={styles.receiptThumb} />
                                                <View style={{ flex: 1 }}>
                                                    <Text style={[styles.attachedText, { color: colors.success }]}>تم إرفاق الإشعار ✓</Text>
                                                    <Text style={[styles.attachedSub, { color: colors.textMuted }]}>اضغط لتغيير الصورة</Text>
                                                </View>
                                                <Ionicons name="checkmark-circle" size={22} color={colors.success} />
                                            </View>
                                        ) : (
                                            <View style={styles.attachRow}>
                                                <View style={[styles.attachIconWrap, { backgroundColor: colors.primary + '15' }]}>
                                                    <Ionicons name="cloud-upload-outline" size={24} color={colors.primary} />
                                                </View>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={[styles.attachTitle, { color: colors.text }]}>إرفاق إشعار التحويل</Text>
                                                    <Text style={[styles.attachSub, { color: colors.textMuted }]}>للتحقق من التحويل</Text>
                                                </View>
                                                <Ionicons name="camera-outline" size={22} color={colors.primary} />
                                            </View>
                                        )}
                                    </TouchableOpacity>

                                    {/* 24-hour notice */}
                                    <View style={[styles.noticeCard, { backgroundColor: '#FFF3CD' }]}>
                                        <Ionicons name="time-outline" size={20} color="#856404" />
                                        <Text style={styles.noticeText}>سيتم {mode === 'deposit' ? 'إيداع المبلغ في' : 'سحب المبلغ من'} حسابك خلال 24 ساعة</Text>
                                    </View>

                                    {/* Attach receipt notice */}
                                    <View style={[styles.noticeCard, { backgroundColor: '#D4EDDA' }]}>
                                        <Ionicons name="document-attach-outline" size={20} color="#155724" />
                                        <Text style={[styles.noticeText, { color: '#155724' }]}>
                                            أرفق إشعار التحويل للتحقق من التحويل
                                        </Text>
                                    </View>

                                    {/* Contact Numbers */}
                                    <View style={[styles.contactCard, { backgroundColor: colors.card }]}>
                                        <Text style={[styles.contactTitle, { color: colors.text }]}>📞 أرقام التواصل</Text>
                                        <TouchableOpacity style={styles.contactRow} onPress={() => Linking.openURL(`tel:${CONTACT_PHONE}`)}>
                                            <Ionicons name="call-outline" size={16} color={colors.primary} />
                                            <Text style={[styles.contactNum, { color: colors.textSecondary }]}>{CONTACT_PHONE}</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.contactRow} onPress={() => Linking.openURL(`tel:${CONTACT_PHONE2}`)}>
                                            <Ionicons name="call-outline" size={16} color={colors.primary} />
                                            <Text style={[styles.contactNum, { color: colors.textSecondary }]}>{CONTACT_PHONE2}</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.contactRow} onPress={() => Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}`)}>
                                            <Ionicons name="logo-whatsapp" size={16} color="#25D366" />
                                            <Text style={[styles.contactNum, { color: '#25D366' }]}>واتساب</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {/* Confirm Button - only enabled when receipt attached */}
                                    <TouchableOpacity onPress={confirmPayment} disabled={!receiptImage} activeOpacity={0.8}>
                                        <LinearGradient
                                            colors={receiptImage ? ['#00B894', '#00CEC9'] : ['#CCC', '#BBB']}
                                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                            style={styles.confirmBtn}
                                        >
                                            <Ionicons name={receiptImage ? 'checkmark-circle' : 'lock-closed'} size={20} color="#FFF" />
                                            <Text style={styles.confirmText}>
                                                تأكيد {mode === 'deposit' ? 'الإيداع' : 'السحب'}
                                            </Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Receipt Image Preview Modal */}
            <Modal visible={!!previewReceiptImage} transparent animationType="fade" onRequestClose={() => setPreviewReceiptImage(null)}>
                <TouchableOpacity
                    style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' }}
                    activeOpacity={1}
                    onPress={() => setPreviewReceiptImage(null)}
                >
                    {previewReceiptImage && (
                        <Image
                            source={{ uri: previewReceiptImage }}
                            style={{ width: '90%', height: '70%', borderRadius: 16 }}
                            resizeMode="contain"
                        />
                    )}
                    <TouchableOpacity
                        style={{
                            position: 'absolute', top: insets.top + 16, right: 16,
                            width: 40, height: 40, borderRadius: 20,
                            backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center'
                        }}
                        onPress={() => setPreviewReceiptImage(null)}
                    >
                        <Ionicons name="close" size={24} color="#FFF" />
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingBottom: Spacing.xxl, paddingHorizontal: Spacing.xl },
    headerTitle: { color: '#FFF', fontSize: FontSize.xxl, fontWeight: '800', textAlign: 'center', marginBottom: Spacing.xl },
    balanceCard: { alignItems: 'center', paddingVertical: Spacing.lg },
    balanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.md },
    balanceAmount: { color: '#FFF', fontSize: 44, fontWeight: '900', marginTop: Spacing.xs },
    currencyLabel: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.lg, fontWeight: '600', marginBottom: Spacing.sm },
    balanceActions: { flexDirection: 'row', gap: Spacing.lg, marginTop: Spacing.md },
    balanceBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full },
    balanceBtnActive: { backgroundColor: '#FFF' },
    balanceBtnText: { color: 'rgba(255,255,255,0.6)', fontWeight: '600', fontSize: FontSize.sm },
    balanceBtnTextActive: { color: '#00B894' },
    content: { padding: Spacing.xl },
    amountCard: { borderRadius: BorderRadius.xl, padding: Spacing.xl, ...Shadow.sm },
    amountLabel: { fontSize: FontSize.lg, fontWeight: '700', marginBottom: Spacing.lg },
    amountInput: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderWidth: 1 },
    currency: { fontSize: FontSize.lg, fontWeight: '800', marginRight: Spacing.sm },
    amountField: { flex: 1, fontSize: FontSize.xxl, fontWeight: '700', textAlign: 'center' },
    quickAmounts: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg, marginBottom: Spacing.xl },
    quickBtn: { flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, alignItems: 'center' },
    quickText: { fontSize: FontSize.md, fontWeight: '700' },
    actionBtn: { borderRadius: BorderRadius.xl, paddingVertical: Spacing.md + 2, alignItems: 'center' },
    actionBtnText: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '700' },
    historyTitle: { fontSize: FontSize.xl, fontWeight: '800', marginTop: Spacing.xxl, marginBottom: Spacing.lg },
    emptyState: { alignItems: 'center', paddingVertical: Spacing.xxxl, gap: Spacing.md },
    emptyText: { fontSize: FontSize.md },
    txItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, borderRadius: BorderRadius.lg, marginBottom: Spacing.sm, gap: Spacing.md },
    txIcon: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    txInfo: { flex: 1 },
    txType: { fontSize: FontSize.md, fontWeight: '600' },
    txDate: { fontSize: FontSize.sm, marginTop: 2 },
    txAmount: { fontSize: FontSize.md, fontWeight: '800' },

    // Bottom Sheet
    sheetOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
    sheet: { borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, padding: Spacing.xl, paddingBottom: 40 },
    sheetHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: Spacing.xl },
    sheetTitle: { fontSize: FontSize.xl, fontWeight: '800', textAlign: 'center', marginBottom: Spacing.sm },
    sheetAmount: { fontSize: FontSize.xxl, fontWeight: '900', textAlign: 'center', marginBottom: Spacing.xxl },
    methodCard: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.md, gap: Spacing.md },
    methodIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    methodEmoji: { fontSize: 22 },
    methodInfo: { flex: 1 },
    methodName: { fontSize: FontSize.md, fontWeight: '700' },
    methodSub: { fontSize: FontSize.sm, marginTop: 2 },

    // Card Details Sheet
    cardSheet: { borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, padding: Spacing.xl, paddingBottom: 40, maxHeight: '90%' },

    // Credit Card
    creditCard: { borderRadius: BorderRadius.xl, padding: Spacing.xl, height: 200, marginBottom: Spacing.lg },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
    cardBank: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '800' },
    cardType: { color: 'rgba(255,255,255,0.6)', fontSize: FontSize.sm, fontWeight: '600' },
    cardChip: { marginTop: Spacing.lg },
    chipOuter: { width: 40, height: 30, borderRadius: 6, backgroundColor: '#FFD700', justifyContent: 'center', alignItems: 'center' },
    chipInner: { width: 25, height: 18, borderRadius: 3, borderWidth: 1, borderColor: '#DAA520' },
    cardNumber: { color: '#FFF', fontSize: FontSize.xxl, fontWeight: '700', letterSpacing: 3, marginTop: Spacing.lg },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 'auto' },
    cardLabel: { color: 'rgba(255,255,255,0.5)', fontSize: FontSize.xs },
    cardName: { color: '#FFF', fontSize: FontSize.sm, fontWeight: '600' },
    masterLogo: { flexDirection: 'row' },
    masterCircle: { width: 28, height: 28, borderRadius: 14, opacity: 0.85 },

    // ZainCash Card
    zainCard: { borderRadius: BorderRadius.xl, padding: Spacing.xxl, alignItems: 'center', marginBottom: Spacing.lg },
    zainLogo: { fontSize: 24, color: '#FFF', fontWeight: '800', marginBottom: Spacing.md },
    zainNumber: { color: '#FFF', fontSize: FontSize.xxl, fontWeight: '800', letterSpacing: 2 },
    zainName: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.md, marginTop: Spacing.sm },

    // Copy button
    copyBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.lg },
    copyText: { fontSize: FontSize.md, fontWeight: '600' },

    // Receipt attachment
    attachBtn: { borderRadius: BorderRadius.lg, borderWidth: 1.5, marginBottom: Spacing.md, overflow: 'hidden' },
    attachRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: Spacing.md },
    attachIconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    attachTitle: { fontSize: FontSize.md, fontWeight: '700' },
    attachSub: { fontSize: FontSize.sm, marginTop: 2 },
    attachedRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md },
    receiptThumb: { width: 50, height: 50, borderRadius: 10 },
    attachedText: { fontSize: FontSize.md, fontWeight: '700' },
    attachedSub: { fontSize: FontSize.xs, marginTop: 2 },

    // Success state
    successContainer: { alignItems: 'center', paddingVertical: Spacing.xxl },
    successCircle: { marginBottom: Spacing.lg },
    successTitle: { fontSize: FontSize.xl, fontWeight: '800', marginBottom: Spacing.sm, textAlign: 'center' },
    successSub: { fontSize: FontSize.md, textAlign: 'center', lineHeight: 24, marginBottom: Spacing.xl },
    successAmountBox: { paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.lg, borderRadius: BorderRadius.xl, alignItems: 'center' },
    successAmountLabel: { fontSize: FontSize.sm, marginBottom: 4 },
    successAmount: { fontSize: FontSize.xxl, fontWeight: '900' },

    // Amount summary
    amountSummary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderRadius: BorderRadius.lg, marginBottom: Spacing.md },
    summaryLabel: { fontSize: FontSize.md },
    summaryAmount: { fontSize: FontSize.xl, fontWeight: '800' },

    // Notice
    noticeCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg, borderRadius: BorderRadius.lg, marginBottom: Spacing.md },
    noticeText: { flex: 1, fontSize: FontSize.sm, fontWeight: '600', color: '#856404', lineHeight: 20 },

    // Contact
    contactCard: { borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg },
    contactTitle: { fontSize: FontSize.md, fontWeight: '700', marginBottom: Spacing.md },
    contactRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xs },
    contactNum: { fontSize: FontSize.md },

    // Confirm
    confirmBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, borderRadius: BorderRadius.xl, paddingVertical: Spacing.md + 2 },
    confirmText: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '700' },
});
