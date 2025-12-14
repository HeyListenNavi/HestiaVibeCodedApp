import React from 'react';
import { View, Text, Image, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Product } from '@/types/marketplace';

export default function MarketplaceDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    const queryClient = useQueryClient();

    // Attempt to find the product in the cached list data
    const cachedProduct = queryClient.getQueryData<{ pages: { data: Product[] }[] }>(['marketplace'])
        ?.pages.flatMap(page => page.data).find(p => p.id === Number(id));

    const { data: product, isLoading, error } = useQuery({
        queryKey: ['product', id],
        queryFn: async () => {
            const response = await client.get<Product>(`/marketplace/${id}`);
            // Validation: API might return incomplete data (e.g., { resident: null })
            if (!response.data.title && cachedProduct) {
                return cachedProduct;
            }
            return response.data;
        },
        initialData: cachedProduct,
        enabled: !!id,
    });

    if (isLoading) {
        return (
            <ScreenWrapper className="items-center justify-center">
                <ActivityIndicator size="large" color="#0D486C" />
            </ScreenWrapper>
        );
    }

    if (error || !product) {
        return (
            <ScreenWrapper className="items-center justify-center">
                <Text className="text-slate-500 mb-4">Product not found</Text>
                <Button title="Go Back" onPress={() => router.back()} />
            </ScreenWrapper>
        );
    }

    return (
        <ScreenWrapper className="p-0">
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                <View className="relative">
                    {product.photo_url ? (
                        <Image source={{ uri: product.photo_url }} className="w-full h-80" resizeMode="cover" />
                    ) : (
                        <View className="w-full h-80 bg-slate-200 items-center justify-center">
                            <MaterialCommunityIcons name="image-off" size={60} color="#94A3B8" />
                        </View>
                    )}
                    <Button
                        title="Back"
                        variant="ghost"
                        className="absolute top-10 left-4 bg-white/80 rounded-full py-2 px-4 shadow-sm" // Style hack for back button
                        onPress={() => router.back()}
                    />
                </View>

                <View className="px-6 py-6 bg-white -mt-6 rounded-t-3xl shadow-sm">
                    <View className="flex-row justify-between items-start mb-4">
                        <Text className="text-2xl font-bold text-slate-800 flex-1 mr-4">{product.title}</Text>
                        <Text className="text-3xl font-bold text-primary">${product.price}</Text>
                    </View>

                    <View className="flex-row items-center mb-6">
                        <View className="w-10 h-10 bg-slate-200 rounded-full items-center justify-center mr-3">
                            <Text className="font-bold text-slate-500">{product.user?.name.charAt(0)}</Text>
                        </View>
                        <View>
                            <Text className="text-slate-800 font-semibold">{product.user?.name}</Text>
                            <Text className="text-slate-400 text-xs">Resident</Text>
                        </View>
                    </View>

                    <Text className="text-slate-600 leading-6 text-base">{product.description}</Text>

                    <Button
                        title="Contact Seller"
                        className="mt-8"
                        onPress={() => router.push({
                            pathname: '/chat',
                            params: {
                                receiverId: product.user_id,
                                receiverName: product.user?.name || 'Seller'
                            }
                        })}
                    />
                </View>
            </ScrollView>
        </ScreenWrapper>
    );
}
