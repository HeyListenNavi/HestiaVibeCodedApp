import React, { useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, Modal } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import QRCode from 'react-native-qrcode-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Invitation } from '@/types/api';

export default function AccessScreen() {
    const router = useRouter();
    const [selectedQR, setSelectedQR] = useState<string | null>(null);

    const { data, isLoading, refetch } = useQuery({
        queryKey: ['invitations'],
        queryFn: async () => {
            const response = await client.get<{ data: Invitation[] }>('/invitations');
            return response.data.data || response.data; // Handle { data: [...] } or [...]
        },
    });

    const renderItem = ({ item }: { item: Invitation }) => (
        <Card className="mb-4">
            <View className="flex-row justify-between items-start mb-4">
                <View>
                    <Text className="text-lg font-bold text-slate-800">{item.visitor_name || 'Visitor'}</Text>
                    <Text className="text-slate-500 text-sm">Expires: {new Date(item.expiration_date).toLocaleDateString()} {new Date(item.expiration_date).toLocaleTimeString()}</Text>
                </View>
                <View className={`px-2 py-1 rounded-full ${item.status === 'active' ? 'bg-green-100' : 'bg-slate-100'}`}>
                    <Text className={`text-xs font-bold capitalize ${item.status === 'active' ? 'text-green-700' : 'text-slate-500'}`}>{item.status}</Text>
                </View>
            </View>

            {item.status === 'active' && (
                <TouchableOpacity onPress={() => setSelectedQR(item.qr_code)}>
                    <View className="items-center bg-white p-2 rounded-xl self-center">
                        <QRCode value={item.qr_code} size={150} />
                        <Text className="mt-2 text-slate-400 text-xs font-mono">{item.qr_code}</Text>
                        <Text className="text-primary text-xs mt-1">Tap to enlarge</Text>
                    </View>
                </TouchableOpacity>
            )}
        </Card>
    );

    return (
        <ScreenWrapper>
            <Modal visible={!!selectedQR} transparent={true} animationType="fade" onRequestClose={() => setSelectedQR(null)}>
                <TouchableOpacity
                    className="flex-1 bg-black/90 items-center justify-center p-4"
                    activeOpacity={1}
                    onPress={() => setSelectedQR(null)}
                >
                    <View className="bg-white p-8 rounded-xl items-center">
                        <QRCode value={selectedQR || 'error'} size={300} />
                        <Text className="mt-4 text-slate-500 font-mono text-lg">{selectedQR}</Text>
                        <Text className="mt-8 text-primary font-bold">Tap anywhere to close</Text>
                    </View>
                </TouchableOpacity>
            </Modal>

            <View className="flex-row justify-between items-center mb-6">
                <View>
                    <Text className="text-3xl font-bold text-primary">Access</Text>
                    <Text className="text-slate-500">My Invitations</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push('/(app)/access/create')}
                    className="w-10 h-10 bg-secondary rounded-full items-center justify-center"
                >
                    <MaterialCommunityIcons name="plus" size={24} color="white" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={data as Invitation[]}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                refreshControl={
                    <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor="#0D486C" />
                }
                ListEmptyComponent={
                    !isLoading ? (
                        <View className="items-center py-10">
                            <Text className="text-slate-500">No active invitations found.</Text>
                            <Button title="Create Invitation" variant="outline" className="mt-4" onPress={() => router.push('/(app)/access/create')} />
                        </View>
                    ) : null
                }
                contentContainerStyle={{ paddingBottom: 20 }}
            />
        </ScreenWrapper>
    );
}
