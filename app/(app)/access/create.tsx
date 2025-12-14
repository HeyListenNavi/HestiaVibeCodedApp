import React from 'react';
import { View, Text, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Invitation } from '@/types/api';

const invitationSchema = z.object({
    visitor_name: z.string().min(2, 'Visitor name is required'),
    expiration_hours: z.string().optional(), // Input as string, convert to number
});

type InvitationFormData = z.infer<typeof invitationSchema>;

export default function CreateInvitationScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const { control, handleSubmit, formState: { errors } } = useForm<InvitationFormData>({
        resolver: zodResolver(invitationSchema),
        defaultValues: {
            expiration_hours: '24',
        }
    });

    const createMutation = useMutation({
        mutationFn: async (data: InvitationFormData) => {
            const payload = {
                ...data,
                expiration_hours: data.expiration_hours ? parseInt(data.expiration_hours) : 24,
            };
            const response = await client.post<{ data: Invitation }>('/invitations', payload);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['invitations'] });
            Alert.alert('Success', 'Invitation created successfully', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        },
        onError: (error: any) => {
            Alert.alert('Error', error.message || 'Failed to create invitation');
        },
    });

    const onSubmit = (data: InvitationFormData) => {
        createMutation.mutate(data);
    };

    return (
        <ScreenWrapper className="justify-center">
            <View className="mb-6">
                <Text className="text-3xl font-bold text-primary">New Invitation</Text>
                <Text className="text-slate-500">Generate a QR code for your visitor.</Text>
            </View>

            <Card>
                <Controller
                    control={control}
                    name="visitor_name"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                            label="Visitor Name"
                            placeholder="Alice Smith"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            error={errors.visitor_name?.message}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="expiration_hours"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                            label="Valid For (Hours)"
                            placeholder="24"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            keyboardType="numeric"
                            error={errors.expiration_hours?.message}
                        />
                    )}
                />

                <Button
                    title="Generate QR Code"
                    onPress={handleSubmit(onSubmit)}
                    isLoading={createMutation.isPending}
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
