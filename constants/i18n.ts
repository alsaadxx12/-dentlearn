import React, { createContext, useCallback, useContext, useState } from 'react';

type Lang = 'ar' | 'en';

// Utility: Force Western (English) digits everywhere for consistency
// Android with Arabic locale shows ٠١٢٣ instead of 0123
const arabicHindiMap: Record<string, string> = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

export function toEnglishDigits(str: string | number): string {
    return String(str).replace(/[٠-٩]/g, (d) => arabicHindiMap[d] || d);
}

// Shorthand alias
export const toEn = toEnglishDigits;

const translations = {
    ar: {
        // Navigation
        home: 'الرئيسية',
        myCourses: 'كورساتي',
        cart: 'السلة',
        profile: 'حسابي',
        wallet: 'المحفظة',
        search: 'بحث',

        // Home
        greeting: 'مرحباً',
        discoverCourses: 'اكتشف كورسات طب الأسنان',
        specializations: 'التخصصات',
        mostPopular: 'الأكثر شعبية',
        bestSelling: 'الأكثر مبيعاً',
        discounts: 'خصومات',
        all: 'الكل',
        courses: 'الكورسات',
        seeAll: 'عرض الكل',
        searchCourses: 'ابحث عن كورس...',

        // Course
        addToCart: 'أضف للسلة',
        inCart: 'في السلة ✓',
        purchased: 'تم الشراء ✓',
        aboutCourse: 'عن الكورس',
        content: 'المحتوى',
        instructor: 'المدرّب',
        students: 'طالب',
        lessons: 'درس',
        reviews: 'تقييم',
        level: 'المستوى',
        beginner: 'مبتدئ',
        intermediate: 'متوسط',
        advanced: 'متقدم',
        featured: 'مميز',
        discount: 'خصم',
        showMore: 'عرض الكل',
        showLess: 'عرض أقل',
        course: 'كورس',

        // Cart
        shoppingCart: 'سلة التسوق',
        clearAll: 'مسح الكل',
        checkout: 'إتمام الشراء',
        subtotal: 'المجموع الأصلي',
        savings: 'التوفير',
        total: 'الإجمالي',
        emptyCart: 'السلة فارغة',
        emptyCartSub: 'أضف كورسات للسلة وابدأ التعلم!',
        browseCourses: 'تصفح الكورسات',
        confirmPurchase: 'تأكيد الشراء',
        purchaseSuccess: '🎉 تم الشراء بنجاح!',
        purchaseSuccessMsg: 'يمكنك الآن مشاهدة الكورسات من صفحة كورساتي',
        cancel: 'إلغاء',
        buyNow: 'شراء الآن',

        // My Courses
        myCoursesTitle: 'كورساتي',
        enrolled: 'كورس مسجل',
        noCourses: 'لم تشتري أي كورس بعد',
        noCoursesYet: 'لا توجد كورسات بعد',
        noCoursesSub: 'تصفح الكورسات واشتري أول كورس لك!',
        learning: 'قيد التعلم',

        // Profile
        editProfile: 'تعديل الملف الشخصي',
        notifications: 'الإشعارات',
        paymentMethods: 'طرق الدفع',
        helpSupport: 'المساعدة والدعم',
        privacy: 'الخصوصية والأمان',
        about: 'عن التطبيق',
        darkMode: 'الوضع الليلي',
        language: 'اللغة',
        logout: 'تسجيل الخروج',
        learningHours: 'ساعة تعلم',
        certificates: 'شهادة',
        achievement: 'متعلم متميز',
        achievementSub: 'أكمل 5 كورسات للحصول على شارة ذهبية',
        savedLocation: 'اعدادات الموقع المحفوظ',
        discountNotifications: 'إشعارات الخصومات',
        offerNotifications: 'إشعارات العروض',
        specialtyNotifications: 'إشعارات التخصصات المفضلة',
        notificationSettings: 'إعدادات الإشعارات',
        changePassword: 'تغيير كلمة المرور',
        currentPassword: 'كلمة المرور الحالية',
        newPassword: 'كلمة المرور الجديدة',
        confirmPassword: 'تأكيد كلمة المرور',
        saveChanges: 'حفظ التغييرات',
        supportChat: 'الدردشة مع الدعم',
        typeMessage: 'اكتب رسالتك...',
        send: 'إرسال',
        aboutAppTitle: 'عن التطبيق',
        aboutAppDesc: 'تطبيق متخصص في كورسات طب الأسنان، يوفر محتوى تعليمي احترافي من أفضل الأطباء والمتخصصين في مجال طب الأسنان.',
        contactSupport: 'التواصل مع الدعم',
        whatsappSupport: 'تواصل عبر الواتساب',
        appVersion: 'إصدار التطبيق',
        passwordChanged: 'تم تغيير كلمة المرور بنجاح',

        // Auth
        login: 'تسجيل الدخول',
        register: 'إنشاء حساب',
        phoneNumber: 'رقم الهاتف',
        otp: 'رمز التحقق',
        sendCode: 'إرسال الرمز',
        verify: 'تحقق',
        fullName: 'الاسم الكامل',
        email: 'البريد الإلكتروني',
        createAccount: 'إنشاء الحساب',
        alreadyHaveAccount: 'لديك حساب؟',
        dontHaveAccount: 'ليس لديك حساب؟',
        loginWithGoogle: 'تسجيل الدخول بحساب Google',
        orLoginWith: 'أو سجل الدخول بـ',
        welcomeBack: 'مرحباً بك مجدداً',
        joinUs: 'انضم إلينا',
        enterPhone: 'أدخل رقم هاتفك',
        enterOtp: 'أدخل رمز التحقق',
        password: 'كلمة المرور',
        enterEmail: 'أدخل بريدك الإلكتروني',
        enterPassword: 'أدخل كلمة المرور',
        loginError: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
        registerError: 'حدث خطأ أثناء إنشاء الحساب',
        emailExists: 'هذا البريد الإلكتروني مسجل مسبقاً',
        noAccount: 'لا يوجد حساب بهذا البريد. قم بإنشاء حساب أولاً',
        googleNoAccount: 'لا يوجد حساب بهذا البريد. قم بإنشاء حساب أولاً',

        // Wallet
        myWallet: 'المحفظة',
        balance: 'الرصيد الحالي',
        deposit: 'إيداع',
        withdraw: 'سحب',
        amount: 'المبلغ',
        confirm: 'تأكيد',
        transactionHistory: 'سجل المعاملات',
        noTransactions: 'لا توجد معاملات',

        // Search
        searchTitle: 'بحث',
        noResults: 'لا توجد نتائج',
        tryDifferent: 'جرّب البحث بكلمات مختلفة',
        recentSearches: 'عمليات البحث الأخيرة',

        // Location
        location: 'العراق، بغداد',

        // Specializations
        generalDentistry: 'طب الأسنان العام',
        orthodontics: 'تقويم الأسنان',
        endodontics: 'علاج الجذور',
        prosthodontics: 'التعويضات السنية',
        periodontics: 'أمراض اللثة',
        oralSurgery: 'جراحة الفم',
        pediatricDentistry: 'طب أسنان الأطفال',
        cosmeticDentistry: 'تجميل الأسنان',
    },
    en: {
        home: 'Home',
        myCourses: 'My Courses',
        cart: 'Cart',
        profile: 'Profile',
        wallet: 'Wallet',
        search: 'Search',

        greeting: 'Hello',
        discoverCourses: 'Discover Dental Courses',
        specializations: 'Specializations',
        mostPopular: 'Most Popular',
        bestSelling: 'Best Selling',
        discounts: 'Discounts',
        all: 'All',
        courses: 'Courses',
        seeAll: 'See All',
        searchCourses: 'Search for a course...',

        addToCart: 'Add to Cart',
        inCart: 'In Cart ✓',
        purchased: 'Purchased ✓',
        aboutCourse: 'About the Course',
        content: 'Content',
        instructor: 'Instructor',
        students: 'Students',
        lessons: 'Lessons',
        reviews: 'Reviews',
        level: 'Level',
        beginner: 'Beginner',
        intermediate: 'Intermediate',
        advanced: 'Advanced',
        featured: 'Featured',
        discount: 'Off',
        showMore: 'Show All',
        showLess: 'Show Less',
        course: 'Course',

        shoppingCart: 'Shopping Cart',
        clearAll: 'Clear All',
        checkout: 'Checkout',
        subtotal: 'Subtotal',
        savings: 'Savings',
        total: 'Total',
        emptyCart: 'Cart is Empty',
        emptyCartSub: 'Add courses to your cart and start learning!',
        browseCourses: 'Browse Courses',
        confirmPurchase: 'Confirm Purchase',
        purchaseSuccess: '🎉 Purchase Successful!',
        purchaseSuccessMsg: 'You can now watch courses from My Courses page.',
        cancel: 'Cancel',
        buyNow: 'Buy Now',

        myCoursesTitle: 'My Courses',
        enrolled: 'Enrolled Course',
        noCourses: 'No courses purchased yet',
        noCoursesYet: 'No Courses Yet',
        noCoursesSub: 'Browse courses and buy your first one!',
        learning: 'Learning',

        editProfile: 'Edit Profile',
        notifications: 'Notifications',
        paymentMethods: 'Payment Methods',
        helpSupport: 'Help & Support',
        privacy: 'Privacy & Security',
        about: 'About App',
        darkMode: 'Dark Mode',
        language: 'Language',
        logout: 'Logout',
        learningHours: 'Hours',
        certificates: 'Certificates',
        achievement: 'Star Learner',
        achievementSub: 'Complete 5 courses to earn a gold badge',
        savedLocation: 'Saved Location Settings',
        discountNotifications: 'Discount Notifications',
        offerNotifications: 'Offer Notifications',
        specialtyNotifications: 'Favorite Specialty Notifications',
        notificationSettings: 'Notification Settings',
        changePassword: 'Change Password',
        currentPassword: 'Current Password',
        newPassword: 'New Password',
        confirmPassword: 'Confirm Password',
        saveChanges: 'Save Changes',
        supportChat: 'Chat with Support',
        typeMessage: 'Type your message...',
        send: 'Send',
        aboutAppTitle: 'About the App',
        aboutAppDesc: 'An app specialized in dental courses, providing professional educational content from the best doctors and specialists in the field of dentistry.',
        contactSupport: 'Contact Support',
        whatsappSupport: 'Contact via WhatsApp',
        appVersion: 'App Version',
        passwordChanged: 'Password changed successfully',

        login: 'Login',
        register: 'Register',
        phoneNumber: 'Phone Number',
        otp: 'OTP Code',
        sendCode: 'Send Code',
        verify: 'Verify',
        fullName: 'Full Name',
        email: 'Email',
        createAccount: 'Create Account',
        alreadyHaveAccount: 'Already have an account?',
        dontHaveAccount: "Don't have an account?",
        loginWithGoogle: 'Login with Google',
        orLoginWith: 'Or login with',
        welcomeBack: 'Welcome Back',
        joinUs: 'Join Us',
        enterPhone: 'Enter your phone number',
        enterOtp: 'Enter the verification code',
        password: 'Password',
        enterEmail: 'Enter your email',
        enterPassword: 'Enter your password',
        loginError: 'Invalid email or password',
        registerError: 'Error creating account',
        emailExists: 'This email is already registered',
        noAccount: 'No account found. Please register first',
        googleNoAccount: 'No account found. Please register first',

        myWallet: 'My Wallet',
        balance: 'Current Balance',
        deposit: 'Deposit',
        withdraw: 'Withdraw',
        amount: 'Amount',
        confirm: 'Confirm',
        transactionHistory: 'Transaction History',
        noTransactions: 'No transactions',

        searchTitle: 'Search',
        noResults: 'No Results',
        tryDifferent: 'Try searching with different keywords',
        recentSearches: 'Recent Searches',

        location: 'Iraq, Baghdad',

        generalDentistry: 'General Dentistry',
        orthodontics: 'Orthodontics',
        endodontics: 'Endodontics',
        prosthodontics: 'Prosthodontics',
        periodontics: 'Periodontics',
        oralSurgery: 'Oral Surgery',
        pediatricDentistry: 'Pediatric Dentistry',
        cosmeticDentistry: 'Cosmetic Dentistry',
    },
};

export type TranslationKey = keyof typeof translations.ar;

interface I18nContextType {
    lang: Lang;
    t: (key: TranslationKey) => string;
    toggleLang: () => void;
    isRTL: boolean;
}

const I18nContext = createContext<I18nContextType>({
    lang: 'ar',
    t: (key) => translations.ar[key],
    toggleLang: () => { },
    isRTL: true,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
    const [lang, setLang] = useState<Lang>('ar');
    const toggleLang = useCallback(() => setLang(prev => prev === 'ar' ? 'en' : 'ar'), []);
    const t = useCallback((key: TranslationKey) => translations[lang][key] || key, [lang]);
    const isRTL = lang === 'ar';

    return React.createElement(
        I18nContext.Provider,
        { value: { lang, t, toggleLang, isRTL } },
        children
    );
}

export function useI18n() {
    return useContext(I18nContext);
}
