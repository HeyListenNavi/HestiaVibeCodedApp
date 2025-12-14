import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Payment } from '@/types/services';

export default function PaymentsScreen() {
    const router = useRouter();

    const { data: payments, isLoading, refetch } = useQuery({
        queryKey: ['payments'],
        queryFn: async () => {
            const response = await client.get<{ data: Payment[] }>('/payments');
            const data = response.data.data || response.data;
            return Array.isArray(data) ? data : [];
        },
    });



    return (
        <ScreenWrapper>
            <View className="flex-row justify-between items-center mb-6">
                <View>
                    <Text className="text-4xl font-bold text-primary">Payments</Text>
                    <Text className="text-lg text-slate-500 mt-1">History & Uploads</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push('/payments/create')}
                    className="w-12 h-12 bg-secondary rounded-2xl items-center justify-center shadow-sm"
                >
                    <MaterialCommunityIcons name="plus" size={28} color="white" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={payments}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor="#0D486C" />}
                ListEmptyComponent={
                    !isLoading ? (
                        <View className="items-center py-10">
                            <Text className="text-lg text-slate-500">No payments recorded.</Text>
                            <Button title="Upload Payment" variant="outline" className="mt-4" onPress={() => router.push('/payments/create')} />
                        </View>
                    ) : null
                }
                contentContainerStyle={{ paddingBottom: 20 }}
            />
        </ScreenWrapper>
    );
}

const renderItem = ({ item }: { item: Payment }) => (
    <Card className="mb-4">
        <View className="flex-row justify-between items-center mb-2">
            <Text className="text-2xl font-bold text-primary">${item.amount}</Text>
            <View className={`px-2.5 py-1 rounded-lg ${item.status === 'approved' ? 'bg-green-100' : 'bg-orange-100'}`}>
                <Text className={`text-sm font-bold capitalize ${item.status === 'approved' ? 'text-green-700' : 'text-orange-700'}`}>{item.status}</Text>
            </View>
        </View>
        <Text className="text-base text-slate-500 mb-2">Paid on {new Date(item.payment_date).toLocaleDateString()}</Text>
        {item.photo_url && (
            <Image source={{ uri: item.photo_url }} className="w-full h-40 rounded-xl mb-2" resizeMode="cover" />
        )}
    </Card>
);
