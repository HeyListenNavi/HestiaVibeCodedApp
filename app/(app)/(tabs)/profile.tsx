import React from 'react';
import { View, Text, Switch, TouchableOpacity, ScrollView, Image } from 'react-native';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/auth';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

// Reusable menu item component
const ProfileMenuItem = ({
    icon,
    label,
    onPress,
    showArrow = true,
    rightElement
}: {
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    label: string;
    onPress?: () => void;
    showArrow?: boolean;
    rightElement?: React.ReactNode;
}) => (
    <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        className="flex-row items-center py-4 border-b border-slate-100 last:border-b-0"
    >
        <View className="w-10 h-10 rounded-full bg-slate-50 items-center justify-center mr-4">
            <MaterialCommunityIcons name={icon} size={20} color="#0D486C" />
        </View>
        <Text className="flex-1 text-slate-800 font-medium text-base">{label}</Text>
        {rightElement}
        {showArrow && !rightElement && (
            <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
        )}
    </TouchableOpacity>
);

export default function ProfileScreen() {
    const { user, logout } = useAuthStore();
    const router = useRouter();

    const handleLogout = () => {
        logout();
    };

    return (
        <ScreenWrapper>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Header */}
                <View className="flex-row justify-between items-center mb-6">
                    <Text className="text-3xl font-bold text-primary">Profile</Text>
                </View>

                {/* Hero Card */}
                <View className="bg-white h-full rounded-3xl p-8 shadow-sm mb-8 items-center justify-center border border-slate-100">
                    <View className="relative">
                        <View className="w-28 h-28 bg-primary/10 rounded-full items-center justify-center mb-5 border-4 border-white shadow-sm">
                            <Text className="text-primary text-5xl font-bold">
                                {user?.name?.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                        <View className="absolute bottom-4 right-0 bg-green-500 w-8 h-8 rounded-full border-4 border-white" />
                    </View>

                    <Text className="text-3xl font-bold text-slate-800 text-center mb-1">{user?.name}</Text>
                    <Text className="text-lg text-slate-500 text-center mb-3">{user?.email}</Text>

                    <View className="bg-primary/10 px-6 py-2 rounded-full mt-2">
                        <Text className="text-primary font-bold text-sm uppercase tracking-wider">
                            {user?.role || 'Resident'}
                        </Text>
                    </View>
                </View>

            </ScrollView>
        </ScreenWrapper>
    );
}
