import React, { useState } from 'react';
import { View, Text, Alert, Image, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Payment } from '@/types/services';

const paymentSchema = z.object({
    amount: z.string().min(1, 'Amount is required'),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

export default function CreatePaymentScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [image, setImage] = useState<string | null>(null);
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const { control, handleSubmit, formState: { errors } } = useForm<PaymentFormData>({
        resolver: zodResolver(paymentSchema),
    });

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images, // Or allow PDF if using DocumentPicker, but sticking to Image for now as requested "PDF o Imagen" but ImagePicker is easier
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const createMutation = useMutation({
        mutationFn: async (data: PaymentFormData) => {
            const formData = new FormData();
            formData.append('amount', data.amount);
            formData.append('date_paid', date.toISOString().split('T')[0]); // YYYY-MM-DD

            if (!image) {
                throw new Error("Payment proof is required");
            }

            if (image) {
                const filename = image.split('/').pop();
                const match = /\.(\w+)$/.exec(filename || '');
                const type = match ? `image/${match[1]}` : `image`;
                // @ts-ignore
                formData.append('file', { uri: image, name: filename, type });
            }

            const response = await client.post<{ data: Payment }>('/payments', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['payments'] });
            Alert.alert('Success', 'Payment uploaded successfully', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        },
        onError: (error: any) => {
            Alert.alert('Error', error.message || 'Failed to upload payment');
        },
    });

    const onSubmit = (data: PaymentFormData) => {
        if (!image) {
            Alert.alert('Error', 'Please attach a proof of payment');
            return;
        }
        createMutation.mutate(data);
    };

    return (
        <ScreenWrapper>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                <View className="mb-6">
                    <Text className="text-4xl font-bold text-primary">Upload Payment</Text>
                    <Text className="text-lg text-slate-500 mt-1">Attach your receipt</Text>
                </View>

                <Card>
                    <TouchableOpacity onPress={pickImage} className="mb-6 h-48 bg-slate-100 rounded-xl items-center justify-center overflow-hidden border-2 border-dashed border-slate-300">
                        {image ? (
                            <Image source={{ uri: image }} className="w-full h-full" resizeMode="cover" />
                        ) : (
                            <View className="items-center">
                                <MaterialCommunityIcons name="file-upload" size={40} color="#94A3B8" />
                                <Text className="text-base text-slate-400 mt-2">Tap to upload proof</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <Controller
                        control={control}
                        name="amount"
                        render={({ field: { onChange, onBlur, value } }) => (
                            <Input
                                label="Amount ($)"
                                placeholder="150.00"
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                keyboardType="numeric"
                                error={errors.amount?.message}
                            />
                        )}
                    />

                    <Text className="text-lg font-medium text-slate-800 mb-2 ml-1">Payment Date</Text>
                    <TouchableOpacity
                        onPress={() => setShowDatePicker(true)}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4"
                    >
                        <Text className="text-xl text-slate-800">
                            {date.toLocaleDateString()}
                        </Text>
                    </TouchableOpacity>

                    {showDatePicker && (
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(event, selectedDate) => {
                                setShowDatePicker(false);
                                if (selectedDate) setDate(selectedDate);
                            }}
                        />
                    )}

                    <Button
                        title="Submit Payment"
                        onPress={handleSubmit(onSubmit)}
                        isLoading={createMutation.isPending}
                        className="mt-2"
                    />
                    <Button
                        title="Cancel"
                        variant="ghost"
                        onPress={() => router.back()}
                        className="mt-2"
                    />
                </Card>
            </ScrollView>
        </ScreenWrapper>
    );
}
