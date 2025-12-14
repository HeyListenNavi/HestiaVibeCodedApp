import React, { useState } from 'react';
import { View, Text, Alert, Platform, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import DateTimePicker from '@react-native-community/datetimepicker';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Reservation } from '@/types/amenities';

const reservationSchema = z.object({
    duration_hours: z.string().min(1, 'Duration is required'),
});

type ReservationFormData = z.infer<typeof reservationSchema>;

export default function ReservationScreen() {
    const router = useRouter();
    const { amenity_id, amenity_name } = useLocalSearchParams();
    const queryClient = useQueryClient();

    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    const { control, handleSubmit, formState: { errors } } = useForm<ReservationFormData>({
        resolver: zodResolver(reservationSchema),
        defaultValues: {
            duration_hours: '1'
        }
    });

    const reserveMutation = useMutation({
        mutationFn: async (data: ReservationFormData) => {
            const payload = {
                amenity_id: Number(amenity_id),
                date: date.toISOString().slice(0, 19).replace('T', ' '), // Format: YYYY-MM-DD HH:mm:ss
                duration_hours: Number(data.duration_hours),
            };
            const response = await client.post<{ data: Reservation }>('/reservations', payload);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reservations'] });
            Alert.alert('Success', 'Reservation confirmed', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        },
        onError: (error: any) => {
            Alert.alert('Reservation Failed', error.message || 'Time slot occupied');
        },
    });

    const onSubmit = (data: ReservationFormData) => {
        reserveMutation.mutate(data);
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (selectedDate) {
            const newDate = new Date(selectedDate);
            newDate.setHours(date.getHours());
            newDate.setMinutes(date.getMinutes());
            setDate(newDate);
            // Show time picker next
            setShowTimePicker(true);
        }
    };

    const onTimeChange = (event: any, selectedDate?: Date) => {
        setShowTimePicker(false);
        if (selectedDate) {
            const newDate = new Date(date);
            newDate.setHours(selectedDate.getHours());
            newDate.setMinutes(selectedDate.getMinutes());
            setDate(newDate);
        }
    };

    return (
        <ScreenWrapper>
            <View className="mb-6">
                <Text className="text-3xl font-bold text-primary">New Reservation</Text>
                <Text className="text-slate-500">Book {amenity_name}</Text>
            </View>

            <Card>
                <Text className="text-slate-800 font-medium mb-1.5 ml-1">Date & Time</Text>
                <TouchableOpacity
                    onPress={() => setShowDatePicker(true)}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4"
                >
                    <Text className="text-slate-800">
                        {date.toLocaleDateString()} at {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </TouchableOpacity>

                {showDatePicker && (
                    <DateTimePicker
                        value={date}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onDateChange}
                        minimumDate={new Date()}
                    />
                )}

                {showTimePicker && (
                    <DateTimePicker
                        value={date}
                        mode="time"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onTimeChange}
                    />
                )}

                <Controller
                    control={control}
                    name="duration_hours"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                            label="Duration (Hours)"
                            placeholder="1"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            keyboardType="numeric"
                            error={errors.duration_hours?.message}
                        />
                    )}
                />

                <Button
                    title="Confirm Reservation"
                    onPress={handleSubmit(onSubmit)}
                    isLoading={reserveMutation.isPending}
                    className="mt-2"
                />

                <Button
                    title="Cancel"
                    variant="ghost"
                    onPress={() => router.back()}
                    className="mt-2"
                />
            </Card>
        </ScreenWrapper>
    );
}
