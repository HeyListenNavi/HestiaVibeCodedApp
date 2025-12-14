import React from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { usePagination } from '@/hooks/usePagination';
import { Product } from '@/types/marketplace';

export default function CommunityScreen() {
    const router = useRouter();
    const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = usePagination<Product>('/marketplace', ['marketplace']);

    const renderItem = ({ item }: { item: Product }) => (
        <TouchableOpacity onPress={() => router.push(`/marketplace/${item.id}`)} activeOpacity={0.8}>
            <Card className="mb-4 p-0 overflow-hidden">
                <View className="h-40 bg-slate-100 items-center justify-center">
                    {item.photo_url ? (
                        <Image source={{ uri: item.photo_url }} className="w-full h-full" resizeMode="cover" />
                    ) : (
                        <MaterialCommunityIcons name="image-off" size={40} color="#94A3B8" />
                    )}
                </View>
                <View className="p-4">
                    <View className="flex-row justify-between items-start">
                        <Text className="text-lg font-bold text-slate-800 flex-1 mr-2" numberOfLines={1}>{item.title}</Text>
                        <Text className="text-primary font-bold text-lg">${item.price}</Text>
                    </View>
                    <Text className="text-slate-500 text-sm mt-1" numberOfLines={2}>{item.description}</Text>
                    <View className="mt-2 flex-row items-center">
                        <MaterialCommunityIcons name="account" size={14} color="#64748B" />
                        <Text className="text-slate-400 text-xs ml-1">{item.user?.name || 'Resident'}</Text>
                    </View>
                </View>
            </Card>
        </TouchableOpacity>
    );

    const flattenData = data?.pages.flatMap(page => page.data) || [];

    return (
        <ScreenWrapper>
            <View className="mb-6 flex-row justify-between items-center">
                <View>
                    <Text className="text-3xl font-bold text-primary">Marketplace</Text>
                    <Text className="text-slate-500">Buy and sell in your community</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push('/amenities')}
                    className="px-4 py-2 bg-slate-100 rounded-full"
                >
                    <Text className="text-primary font-bold">Amenities</Text>
                </TouchableOpacity>
            </View>

            {isLoading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#0D486C" />
                </View>
            ) : (
                <FlatList
                    data={flattenData}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id.toString()}
                    onEndReached={() => {
                        if (hasNextPage) fetchNextPage();
                    }}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={isFetchingNextPage ? <ActivityIndicator color="#0D486C" className="py-4" /> : null}
                    ListEmptyComponent={
                        <View className="items-center py-10">
                            <Text className="text-slate-500">No listings found.</Text>
                        </View>
                    }
                    contentContainerStyle={{ paddingBottom: 80 }}
                />
            )}

            {/* Floating Action Button */}
            <TouchableOpacity
                className="absolute bottom-6 right-6 w-14 h-14 bg-secondary rounded-full items-center justify-center shadow-lg"
                style={{ elevation: 5 }}
                onPress={() => router.push('/marketplace/create')}
            >
                <MaterialCommunityIcons name="plus" size={30} color="white" />
            </TouchableOpacity>
        </ScreenWrapper>
    );
}
