import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import client from '@/api/client';
import { Announcement } from '@/types/api';

export default function AnnouncementsScreen() {
    const router = useRouter();

    const { data: announcements, isLoading, refetch } = useQuery({
        queryKey: ['announcements'],
        queryFn: async () => {
            const response = await client.get<{ data: Announcement[] }>('/announcements');
            return response.data.data;
        },
    });

    const renderItem = ({ item }: { item: Announcement }) => (
        <TouchableOpacity onPress={() => router.push(`/announcements/${item.id}`)} activeOpacity={0.8}>
            <Card className="mb-4 p-0 overflow-hidden">
                {item.photo_url && (
                    <Image source={{ uri: item.photo_url }} className="w-full h-40" resizeMode="cover" />
                )}
                <View className="p-4">
                    <Text className="text-lg font-bold text-slate-800 mb-1">{item.title}</Text>
                    <Text className="text-slate-500 text-sm mb-2" numberOfLines={2}>{item.content}</Text>
                    <Text className="text-xs text-slate-400">{new Date(item.created_at).toLocaleDateString()}</Text>
                </View>
            </Card>
        </TouchableOpacity>
    );

    return (
        <ScreenWrapper>
            <View className="mb-6">
                <Text className="text-3xl font-bold text-primary">Announcements</Text>
                <Text className="text-slate-500">News from your community</Text>
            </View>

            <FlatList
                data={announcements}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor="#0D486C" />}
                ListEmptyComponent={
                    !isLoading ? (
                        <View className="items-center py-10">
                            <Text className="text-slate-500">No announcements yet.</Text>
                        </View>
                    ) : null
                }
                contentContainerStyle={{ paddingBottom: 20 }}
            />
        </ScreenWrapper>
    );
}
