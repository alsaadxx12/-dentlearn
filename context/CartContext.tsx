import { addDoc, collection, doc, increment, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Course } from '../data/courses';
import { db } from '../firebase';
import { useData } from './DataContext';

interface CartItem {
    course: Course;
    addedAt: Date;
}

interface AuthUser {
    id: string;
    name: string;
    phone?: string;
    email?: string;
    avatar: string;
    photoURL?: string;
}

interface WalletTransaction {
    id: string;
    type: 'deposit' | 'withdraw' | 'purchase';
    amount: number;
    date: Date;
    description?: string;
    status?: 'pending' | 'approved' | 'rejected';
    receiptImage?: string;
    rejectionReason?: string;
}

interface CartContextType {
    items: CartItem[];
    cartItems: Course[];
    purchasedCourses: Course[];
    purchasedCourseIds: string[];
    addToCart: (course: Course) => void;
    removeFromCart: (courseId: string) => void;
    clearCart: () => void;
    isInCart: (courseId: string) => boolean;
    isPurchased: (courseId: string) => boolean;
    purchaseAll: () => boolean;
    checkout: () => boolean;
    purchaseSingle: (course: Course) => boolean;
    totalPrice: number;
    totalOriginalPrice: number;
    itemCount: number;
    // Auth
    user: AuthUser | null;
    isLoggedIn: boolean;
    login: (user: AuthUser) => void;
    logout: () => void;
    // Wallet
    walletBalance: number;
    walletTransactions: WalletTransaction[];
    deposit: (amount: number, receiptImage?: string) => void;
    withdraw: (amount: number) => boolean;
    refreshWallet: () => void;
    // Favorites
    favoriteIds: string[];
    toggleFavorite: (courseId: string) => void;
    isFavorite: (courseId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [purchasedCourses, setPurchasedCourses] = useState<Course[]>([]);
    const [user, setUser] = useState<AuthUser | null>(null);
    const [walletBalance, setWalletBalance] = useState(0);
    const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>([]);
    const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

    // Get courses catalog from DataContext to match purchases
    const { courses: allCourses } = useData();
    const purchasedIdsRef = useRef<string[]>([]);

    // Subscribe to user's wallet data from Firestore
    useEffect(() => {
        if (!user?.id) {
            setWalletBalance(0);
            setWalletTransactions([]);
            return;
        }

        // Listen to user doc for balance (real-time)
        const userDocRef = doc(db, 'users', user.id);
        const unsubUser = onSnapshot(userDocRef, (snap) => {
            if (snap.exists()) {
                const data = snap.data();
                setWalletBalance(data.walletBalance || 0);
                setFavoriteIds(data.favorites || []);
            }
        });

        // Listen to walletRequests for this user (real-time sync with admin)
        const walletReqRef = collection(db, 'walletRequests');
        const walletQuery = query(walletReqRef, where('userId', '==', user.id), orderBy('createdAt', 'desc'));
        const unsubWallet = onSnapshot(walletQuery, (snap) => {
            const txs: WalletTransaction[] = snap.docs.map(d => {
                const data = d.data();
                return {
                    id: d.id,
                    type: (data.type || 'deposit') as 'deposit' | 'withdraw' | 'purchase',
                    amount: data.amount || 0,
                    date: data.createdAt?.toDate?.() || new Date(),
                    description: data.type === 'deposit'
                        ? (data.status === 'approved' ? 'تم إيداع المبلغ ✅'
                            : data.status === 'rejected' ? 'تم رفض طلب الإيداع ❌'
                                : 'طلب شحن المحفظة - بانتظار الموافقة')
                        : (data.status === 'approved' ? 'تم السحب ✅'
                            : data.status === 'rejected' ? 'تم رفض طلب السحب ❌'
                                : 'طلب سحب - بانتظار الموافقة'),
                    status: data.status || 'pending',
                    receiptImage: data.receiptImage || undefined,
                    rejectionReason: data.rejectionReason || undefined,
                };
            });
            setWalletTransactions(txs);
        }, (err) => {
            console.log('Wallet query error (index may be needed):', err);
            // Fallback: listen without orderBy
            const fallbackQuery = query(walletReqRef, where('userId', '==', user.id));
            onSnapshot(fallbackQuery, (snap) => {
                const txs: WalletTransaction[] = snap.docs.map(d => {
                    const data = d.data();
                    return {
                        id: d.id,
                        type: (data.type || 'deposit') as 'deposit' | 'withdraw' | 'purchase',
                        amount: data.amount || 0,
                        date: data.createdAt?.toDate?.() || new Date(),
                        description: data.type === 'deposit'
                            ? (data.status === 'approved' ? 'تم إيداع المبلغ ✅'
                                : data.status === 'rejected' ? 'تم رفض طلب الإيداع ❌'
                                    : 'طلب شحن المحفظة - بانتظار الموافقة')
                            : (data.status === 'approved' ? 'تم السحب ✅'
                                : data.status === 'rejected' ? 'تم رفض طلب السحب ❌'
                                    : 'طلب سحب - بانتظار الموافقة'),
                        status: data.status || 'pending',
                        receiptImage: data.receiptImage || undefined,
                        rejectionReason: data.rejectionReason || undefined,
                    };
                });
                // Sort by date descending
                txs.sort((a, b) => b.date.getTime() - a.date.getTime());
                setWalletTransactions(txs);
            });
        });

        // Listen to user's purchases
        const purchasesRef = collection(db, 'users', user.id, 'purchases');
        const unsubPurchases = onSnapshot(purchasesRef, (snap) => {
            const ids = snap.docs.map(d => d.data().courseId || d.id);
            purchasedIdsRef.current = ids;
            // Rebuild purchased courses from course catalog
            const matched = allCourses.filter((c: Course) => ids.includes(c.id));
            setPurchasedCourses(prev => {
                // Also keep any locally purchased courses not yet in catalog
                const localOnly = prev.filter((c: Course) => ids.includes(c.id) && !matched.some((m: Course) => m.id === c.id));
                return [...matched, ...localOnly];
            });
        });

        return () => {
            unsubUser();
            unsubWallet();
            unsubPurchases();
        };
    }, [user?.id, allCourses]);

    // Re-sync purchased courses whenever the courses catalog changes
    useEffect(() => {
        if (purchasedIdsRef.current.length > 0 && allCourses.length > 0) {
            const matched = allCourses.filter((c: Course) => purchasedIdsRef.current.includes(c.id));
            if (matched.length > 0) {
                setPurchasedCourses(prev => {
                    // Merge: catalog courses + locally-only courses
                    const localOnly = prev.filter((c: Course) => purchasedIdsRef.current.includes(c.id) && !matched.some((m: Course) => m.id === c.id));
                    return [...matched, ...localOnly];
                });
            }
        }
    }, [allCourses]);

    const addToCart = useCallback((course: Course) => {
        setItems(prev => {
            if (prev.some(item => item.course.id === course.id)) return prev;
            return [...prev, { course, addedAt: new Date() }];
        });
    }, []);

    const removeFromCart = useCallback((courseId: string) => {
        setItems(prev => prev.filter(item => item.course.id !== courseId));
    }, []);

    const clearCart = useCallback(() => setItems([]), []);

    const isInCart = useCallback((courseId: string) => items.some(item => item.course.id === courseId), [items]);
    const isPurchased = useCallback((courseId: string) => purchasedCourses.some(c => c.id === courseId), [purchasedCourses]);

    // Purchase a single course using wallet balance
    const purchaseSingle = useCallback((course: Course): boolean => {
        if (purchasedCourses.some(c => c.id === course.id)) return true;
        if (course.price > walletBalance || !user?.id) return false;

        // Deduct from wallet in Firestore
        const userDocRef = doc(db, 'users', user.id);
        updateDoc(userDocRef, { walletBalance: increment(-course.price) });

        // Add purchase record
        const purchasesRef = collection(db, 'users', user.id, 'purchases');
        addDoc(purchasesRef, {
            courseId: course.id,
            courseTitle: course.title,
            price: course.price,
            createdAt: serverTimestamp(),
        });

        // Update local state
        setPurchasedCourses(prev => [...prev, course]);
        setItems(prev => prev.filter(item => item.course.id !== course.id));

        return true;
    }, [walletBalance, purchasedCourses, user?.id]);

    // Purchase all items in cart
    const purchaseAll = useCallback((): boolean => {
        const total = items.reduce((sum, item) => sum + item.course.price, 0);
        if (total > walletBalance || !user?.id) return false;

        // Deduct total from wallet
        const userDocRef = doc(db, 'users', user.id);
        updateDoc(userDocRef, { walletBalance: increment(-total) });

        // Add purchase records
        const purchasesRef = collection(db, 'users', user.id, 'purchases');
        for (const item of items) {
            addDoc(purchasesRef, {
                courseId: item.course.id,
                courseTitle: item.course.title,
                price: item.course.price,
                createdAt: serverTimestamp(),
            });
        }

        const newPurchased = items.map(item => item.course);
        setPurchasedCourses(prev => [...prev, ...newPurchased]);
        setItems([]);

        return true;
    }, [items, walletBalance, user?.id]);

    const checkout = purchaseAll;

    const login = useCallback((u: AuthUser) => setUser(u), []);
    const logout = useCallback(() => {
        setUser(null);
        setWalletBalance(0);
        setWalletTransactions([]);
        setPurchasedCourses([]);
    }, []);

    const deposit = useCallback((amount: number, receiptImage?: string) => {
        if (!user?.id) return;

        // Create wallet request in Firestore (single source of truth)
        const walletReqRef = collection(db, 'walletRequests');
        addDoc(walletReqRef, {
            userId: user.id,
            userName: user.name,
            userEmail: user.email || '',
            type: 'deposit',
            amount,
            status: 'pending',
            receiptImage: receiptImage || '',
            notes: '',
            createdAt: serverTimestamp(),
        });
        // No need to create separate transaction - app listens to walletRequests directly
    }, [user?.id, user?.name, user?.email]);

    const withdraw = useCallback((amount: number) => {
        if (amount > walletBalance || !user?.id) return false;

        // Create withdrawal request
        const walletReqRef = collection(db, 'walletRequests');
        addDoc(walletReqRef, {
            userId: user.id,
            userName: user.name,
            userEmail: user.email || '',
            type: 'withdraw',
            amount,
            status: 'pending',
            notes: '',
            createdAt: serverTimestamp(),
        });

        return true;
    }, [walletBalance, user?.id, user?.name, user?.email]);

    const refreshWallet = useCallback(() => {
        // Firestore real-time subscriptions auto-refresh
        if (user?.id) {
            const userDocRef = doc(db, 'users', user.id);
            onSnapshot(userDocRef, (snap) => {
                if (snap.exists()) {
                    setWalletBalance(snap.data().walletBalance || 0);
                }
            });
        }
    }, [user?.id]);

    const cartItems = items.map(item => item.course);
    const purchasedCourseIds = purchasedCourses.map(c => c.id);
    const totalPrice = items.reduce((sum, item) => sum + item.course.price, 0);
    const totalOriginalPrice = items.reduce((sum, item) => sum + item.course.originalPrice, 0);
    const itemCount = items.length;

    return (
        <CartContext.Provider
            value={{
                items, cartItems, purchasedCourses, purchasedCourseIds,
                addToCart, removeFromCart, clearCart, isInCart, isPurchased, purchaseAll, checkout, purchaseSingle,
                totalPrice, totalOriginalPrice, itemCount,
                user, isLoggedIn: !!user, login, logout,
                walletBalance, walletTransactions, deposit, withdraw, refreshWallet,
                favoriteIds,
                toggleFavorite: (courseId: string) => {
                    if (!user?.id) return;
                    const userDocRef = doc(db, 'users', user.id);
                    if (favoriteIds.includes(courseId)) {
                        setFavoriteIds(prev => prev.filter(id => id !== courseId));
                        updateDoc(userDocRef, { favorites: favoriteIds.filter(id => id !== courseId) });
                    } else {
                        setFavoriteIds(prev => [...prev, courseId]);
                        updateDoc(userDocRef, { favorites: [...favoriteIds, courseId] });
                    }
                },
                isFavorite: (courseId: string) => favoriteIds.includes(courseId),
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within a CartProvider');
    return context;
}
