import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function ServicesScreen() {
    const router = useRouter();
    return (
        <ScreenWrapper>
            <View className="mb-6">
                <Text className="text-3xl font-bold text-primary">Services</Text>
                <Text className="text-slate-500">Manage your home services</Text>
            </View>

            <TouchableOpacity onPress={() => router.push('/incidents')} activeOpacity={0.8}>
                <Card className="mb-4 flex-row items-center p-4">
                    <View className="w-12 h-12 bg-orange-100 rounded-full items-center justify-center mr-4">
                        <MaterialCommunityIcons name="alert-circle-outline" size={24} color="#F97316" />
                    </View>
                    <View className="flex-1">
                        <Text className="text-lg font-bold text-slate-800">Report Incident</Text>
                        <Text className="text-slate-500 text-sm">Report issues in your unit or common areas</Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" />
                </Card>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/payments')} activeOpacity={0.8}>
                <Card className="mb-4 flex-row items-center p-4">
                    <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center mr-4">
                        <MaterialCommunityIcons name="cash" size={24} color="#16A34A" />
                    </View>
                    <View className="flex-1">
                        <Text className="text-lg font-bold text-slate-800">Payments</Text>
                        <Text className="text-slate-500 text-sm">Upload payment proofs</Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" />
                </Card>
            </TouchableOpacity>
        </ScreenWrapper>
    );
}
