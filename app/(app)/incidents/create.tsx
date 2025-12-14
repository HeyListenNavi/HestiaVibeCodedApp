import React, { useState } from 'react';
import { View, Text, Alert, Image, TouchableOpacity, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Incident } from '@/types/services';

const incidentSchema = z.object({
    title: z.string().min(3, 'Title is required'),
    description: z.string().min(10, 'Description is required'),
});

type IncidentFormData = z.infer<typeof incidentSchema>;

export default function CreateIncidentScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [image, setImage] = useState<string | null>(null);

    const { control, handleSubmit, formState: { errors } } = useForm<IncidentFormData>({
        resolver: zodResolver(incidentSchema),
    });

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const createMutation = useMutation({
        mutationFn: async (data: IncidentFormData) => {
            const formData = new FormData();
            formData.append('title', data.title);
            formData.append('description', data.description);

            if (image) {
                const filename = image.split('/').pop();
                const match = /\.(\w+)$/.exec(filename || '');
                const type = match ? `image/${match[1]}` : `image`;
                // @ts-ignore
                formData.append('photo', { uri: image, name: filename, type });
            }

            const response = await client.post<{ data: Incident }>('/incidents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['incidents'] });
            Alert.alert('Success', 'Incident reported successfully', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        },
        onError: (error: any) => {
            Alert.alert('Error', error.message || 'Failed to report incident');
        },
    });

    const onSubmit = (data: IncidentFormData) => {
        createMutation.mutate(data);
    };

    return (
        <ScreenWrapper>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                <View className="mb-6">
                    <Text className="text-3xl font-bold text-primary">Report Incident</Text>
                    <Text className="text-slate-500">Describe the issue</Text>
                </View>

                <Card>
                    <TouchableOpacity onPress={pickImage} className="mb-6 h-48 bg-slate-100 rounded-xl items-center justify-center overflow-hidden border-2 border-dashed border-slate-300">
                        {image ? (
                            <Image source={{ uri: image }} className="w-full h-full" resizeMode="cover" />
                        ) : (
                            <View className="items-center">
                                <MaterialCommunityIcons name="camera-plus" size={40} color="#94A3B8" />
                                <Text className="text-slate-400 mt-2">Tap to add photo (Optional)</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <Controller
                        control={control}
                        name="title"
                        render={({ field: { onChange, onBlur, value } }) => (
                            <Input
                                label="Title"
                                placeholder="Leaking pipe"
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                error={errors.title?.message}
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="description"
                        render={({ field: { onChange, onBlur, value } }) => (
                            <Input
                                label="Description"
                                placeholder="Describe the issue in detail..."
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                error={errors.description?.message}
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                                className="h-24"
                            />
                        )}
                    />

                    <Button
                        title="Submit Report"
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
