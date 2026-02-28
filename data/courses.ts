export interface Course {
    id: string;
    title: string;
    titleEn: string;
    instructor: string;
    instructorAvatar: string;
    description: string;
    descriptionEn: string;
    price: number;
    originalPrice: number;
    rating: number;
    reviewCount: number;
    studentsCount: number;
    duration: string;
    lessonsCount: number;
    level: 'مبتدئ' | 'متوسط' | 'متقدم';
    category: string;
    categoryId: string;
    image: string;
    isFeatured: boolean;
    isPopular: boolean;
    isBestSelling: boolean;
    hasDiscount: boolean;
    tags: string[];
    lessons: Lesson[];
}

export interface Lesson {
    id: string;
    title: string;
    duration: string;
    isLocked: boolean;
    videoUrl?: string;
}

export interface Category {
    id: string;
    name: string;
    nameEn: string;
    icon: string;
    image: string;
    courseCount: number;
    gradient: readonly [string, string];
}

export interface Ad {
    id: string;
    title: string;
    subtitle: string;
    gradient: readonly [string, string];
    emoji: string;
    image: string;
}

// Empty data - managed from admin panel
export const ads: Ad[] = [];
export const categories: Category[] = [];
export const courses: Course[] = [];

export const getFeaturedCourses = () => courses.filter(c => c.isFeatured);
export const getPopularCourses = () => courses.filter(c => c.isPopular);
export const getBestSellingCourses = () => courses.filter(c => c.isBestSelling);
export const getDiscountedCourses = () => courses.filter(c => c.hasDiscount);
export const getCoursesByCategory = (categoryId: string) => courses.filter(c => c.categoryId === categoryId);
export const getCourseById = (id: string) => courses.find(c => c.id === id);
