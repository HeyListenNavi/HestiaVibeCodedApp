import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter, Link } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import client from '@/api/client';
import { Announcement } from '@/types/api';
import { useAuthStore } from '@/store/auth';

export default function HomeScreen() {
    const router = useRouter();
    const { user } = useAuthStore();

    const { data: announcements, isLoading } = useQuery({
        queryKey: ['recent_announcements'],
        queryFn: async () => {
            const response = await client.get<{ data: Announcement[] }>('/announcements');
            return response.data.data.slice(0, 3); // Take first 3
        },
    });

    const quickActions = [
        { id: 'access', label: 'Access', icon: 'qrcode-scan', route: '/access' as const, color: '#0D486C' },
        { id: 'chat', label: 'Chat', icon: 'chat-processing-outline', route: '/chat' as const, color: '#116192' },
        { id: 'incidents', label: 'Report', icon: 'alert-circle-outline', route: '/incidents' as const, color: '#F97316' },
        { id: 'payments', label: 'Pay', icon: 'cash', route: '/payments' as const, color: '#16A34A' },
    ];

    return (
        <ScreenWrapper>
            <View className="mb-6 flex-row justify-between items-center">
                <View>
                    <Text className="text-3xl font-bold text-primary">Hestia</Text>
                    <Text className="text-slate-500">Hi, {user?.name || 'Resident'}</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push('/profile')}
                    className="w-10 h-10 bg-slate-200 rounded-full items-center justify-center"
                >
                    <Text className="font-bold text-slate-500">{user?.name?.charAt(0)}</Text>
                </TouchableOpacity>
            </View>

            {/* Quick Actions */}
            <View className="flex-row justify-between mb-8">
                {quickActions.map(action => (
                    <TouchableOpacity
                        key={action.id}
                        onPress={() => router.push(action.route)}
                        className="items-center w-[23%]"
                    >
                        <View
                            className="w-full aspect-square rounded-3xl items-center justify-center mb-2"
                            style={{ backgroundColor: `${action.color}15` }}
                        >
                            <MaterialCommunityIcons name={action.icon as any} size={32} color={action.color} />
                        </View>
                        <Text className="text-sm font-bold text-slate-700 mt-1">{action.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-2xl font-bold text-slate-800">Announcements</Text>
                <Link href="/announcements" asChild>
                    <TouchableOpacity>
                        <Text className="text-primary font-semibold text-base">See All</Text>
                    </TouchableOpacity>
                </Link>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                {announcements?.map(item => (
                    <TouchableOpacity key={item.id} onPress={() => router.push(`/announcements/${item.id}`)} activeOpacity={0.8}>
                        <Card className="mb-5 p-0 overflow-hidden flex-row h-36 border-0 shadow-sm bg-white rounded-2xl">
                            {item.photo_url ? (
                                <Image source={{ uri: item.photo_url }} className="w-32 h-full bg-slate-100" resizeMode="cover" />
                            ) : (
                                <View className="w-32 h-full bg-slate-100 items-center justify-center">
                                    <MaterialCommunityIcons name="newspaper" size={32} color="#CBD5E1" />
                                </View>
                            )}
                            <View className="flex-1 p-5 justify-center">
                                <Text className="text-xl font-bold text-slate-800 mb-2 leading-7" numberOfLines={1}>{item.title}</Text>
                                <Text className="text-base text-slate-500 mb-4 leading-6" numberOfLines={1}>{item.content}</Text>
                                <Text className="text-sm font-semibold text-slate-400 uppercase tracking-wide">
                                    {new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </Text>
                            </View>
                        </Card>
                    </TouchableOpacity>
                ))}
                {!isLoading && announcements?.length === 0 && (
                    <Text className="text-slate-500 text-center py-4">No recent announcements.</Text>
                )}
            </ScrollView>
        </ScreenWrapper>
    );
}
