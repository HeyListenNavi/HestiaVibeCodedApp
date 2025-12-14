import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Incident } from '@/types/services';

export default function IncidentsScreen() {
    const router = useRouter();

    const { data: incidents, isLoading, refetch } = useQuery({
        queryKey: ['incidents'],
        queryFn: async () => {
            const response = await client.get<{ data: Incident[] }>('/incidents');
            const data = response.data.data || response.data;
            return Array.isArray(data) ? data : [];
        },
    });

    const renderItem = ({ item }: { item: Incident }) => (
        <Card className="mb-4">
            <View className="flex-row justify-between items-start mb-2">
                <Text className="text-lg font-bold text-slate-800 flex-1">{item.title}</Text>
                <View className={`px-2 py-1 rounded-full ${item.status === 'resolved' ? 'bg-green-100' : 'bg-orange-100'}`}>
                    <Text className={`text-xs font-bold capitalize ${item.status === 'resolved' ? 'text-green-700' : 'text-orange-700'}`}>{item.status}</Text>
                </View>
            </View>
            <Text className="text-slate-500 mb-2">{item.description}</Text>
            {item.photo_url && (
                <Image source={{ uri: item.photo_url }} className="w-full h-40 rounded-lg mb-2" resizeMode="cover" />
            )}
            <Text className="text-xs text-slate-400 mt-1">{new Date(item.created_at).toLocaleDateString()}</Text>
        </Card>
    );

    return (
        <ScreenWrapper>
            <View className="flex-row justify-between items-center mb-6">
                <View>
                    <Text className="text-3xl font-bold text-primary">Incidents</Text>
                    <Text className="text-slate-500">Reported issues</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push('/incidents/create')}
                    className="w-10 h-10 bg-secondary rounded-full items-center justify-center"
                >
                    <MaterialCommunityIcons name="plus" size={24} color="white" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={incidents}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor="#0D486C" />}
                ListEmptyComponent={
                    !isLoading ? (
                        <View className="items-center py-10">
                            <Text className="text-slate-500">No incidents reported.</Text>
                            <Button title="Report Issue" variant="outline" className="mt-4" onPress={() => router.push('/incidents/create')} />
                        </View>
                    ) : null
                }
                contentContainerStyle={{ paddingBottom: 20 }}
            />
        </ScreenWrapper>
    );
}
