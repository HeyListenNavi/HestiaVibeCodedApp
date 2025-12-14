import React from 'react';
import { ViewProps, View, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { twMerge } from 'tailwind-merge';
import { GestureDetector, Gesture, Directions } from 'react-native-gesture-handler';
import { useRouter, usePathname } from 'expo-router';

interface ScreenWrapperProps extends ViewProps {
    children: React.ReactNode;
    bg?: string;
}

const TAB_ORDER = ['/home', '/access', '/community', '/services', '/profile'];

export const ScreenWrapper = ({ children, className, bg = 'bg-slate-50', ...props }: ScreenWrapperProps) => {
    const router = useRouter();
    const pathname = usePathname();

    const handleNavigation = (direction: 'next' | 'prev') => {
        // Find current tab index. Match exact path or sub-paths (e.g. /announcements is not a tab, but belongs to home stack?)
        // For simplicity, we only match exact tab roots or just navigate based on current root.
        // Actually, pathname might be "/home" or "/amenities/index" (if not in tab).
        // Let's rely on finding standard tab paths. If not found, disable swipe?
        // Or better: "/(app)/(tabs)/home".

        // Simplified check: loop TAB_ORDER and check if pathname ends with it or contains it.
        // expo-router pathname usually is "/home" if matched.
        let currentIndex = TAB_ORDER.findIndex(path => pathname.includes(path));

        // If not found (e.g. on a detail screen), maybe don't swipe?
        // User requested "swipe to change screens" on tabs list.
        if (currentIndex === -1) return;

        let nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

        if (nextIndex >= 0 && nextIndex < TAB_ORDER.length) {
            router.push(TAB_ORDER[nextIndex] as any);
        }
    };

    const flingLeft = Gesture.Fling()
        .direction(Directions.LEFT)
        .onEnd(() => {
            'worklet';
            // runOnJS needed if separating logic, but here we can just call layout function? 
            // Better to use runOnJS to be safe with router.
            // But simplified:
            // handleNavigation('next'); // Error: cannot call JS function from worklet directly without runOnJS.
        })
        .runOnJS(true)
        .onEnd(() => handleNavigation('next'));

    const flingRight = Gesture.Fling()
        .direction(Directions.RIGHT)
        .runOnJS(true)
        .onEnd(() => handleNavigation('prev'));

    const composed = Gesture.Race(flingLeft, flingRight);

    return (
        <GestureDetector gesture={composed}>
            <SafeAreaView className={twMerge('flex-1', bg)}>
                <StatusBar barStyle="dark-content" />
                <View className={twMerge('flex-1 px-6 py-4', className)} {...props}>
                    {children}
                </View>
            </SafeAreaView>
        </GestureDetector>
    );
};
