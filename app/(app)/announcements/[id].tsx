import React from 'react';
import { View, Text, Image, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Announcement } from '@/types/api';

export default function AnnouncementDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    const { data: announcement, isLoading, error } = useQuery({
        queryKey: ['announcement', id],
        queryFn: async () => {
            const response = await client.get<Announcement>(`/announcements/${id}`);
            return response.data;
        },
        enabled: !!id,
    });

    if (isLoading) {
        return (
            <ScreenWrapper className="items-center justify-center">
                <ActivityIndicator size="large" color="#0D486C" />
            </ScreenWrapper>
        );
    }

    if (error || !announcement) {
        return (
            <ScreenWrapper className="items-center justify-center">
                <Text className="text-slate-500 mb-4">Announcement not found</Text>
                <Button title="Go Back" onPress={() => router.back()} />
            </ScreenWrapper>
        );
    }

    return (
        <ScreenWrapper className="p-0">
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                {announcement.photo_url ? (
                    <View className="relative">
                        <Image source={{ uri: announcement.photo_url }} className="w-full h-64" resizeMode="cover" />
                        <Button
                            title="Back"
                            variant="ghost"
                            className="absolute top-10 left-4 bg-white/80 rounded-full py-2 px-4 shadow-sm" // Style hack for back button
                            onPress={() => router.back()}
                        />
                    </View>
                ) : (
                    <View className="pt-10 px-4">
                        <Button title="Back" onPress={() => router.back()} variant="ghost" className="self-start mb-4" />
                    </View>
                )}

                <View className="px-6 py-6 bg-white min-h-screen">
                    <Text className="text-2xl font-bold text-slate-800 mb-2">{announcement.title}</Text>
                    <Text className="text-slate-400 text-sm mb-6">{new Date(announcement.created_at).toLocaleDateString()}</Text>
                    <Text className="text-slate-600 leading-7 text-base">{announcement.content}</Text>
                </View>
            </ScrollView>
        </ScreenWrapper>
    );
}
