import React, { useState } from 'react';
import { View, Text, Alert, Image, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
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

const productSchema = z.object({
    title: z.string().min(3, 'Title is required'),
    description: z.string().min(10, 'Description must be at least 10 chars'),
    price: z.string().min(1, 'Price is required'), // Start as string for input
});

type ProductFormData = z.infer<typeof productSchema>;

export default function CreateProductScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [image, setImage] = useState<string | null>(null);

    const { control, handleSubmit, formState: { errors } } = useForm<ProductFormData>({
        resolver: zodResolver(productSchema),
    });

    const pickImage = async () => {
        // No permissions request is necessary for launching the image library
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
        mutationFn: async (data: ProductFormData) => {
            const formData = new FormData();
            formData.append('title', data.title);
            formData.append('description', data.description);
            formData.append('price', data.price);

            if (image) {
                const filename = image.split('/').pop();
                const match = /\.(\w+)$/.exec(filename || '');
                const type = match ? `image/${match[1]}` : `image`;

                // @ts-ignore: FormData expects specific object shape for React Native
                formData.append('photo', { uri: image, name: filename, type });
            }

            await client.post('/marketplace', formData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketplace'] });
            Alert.alert('Success', 'Product listed successfully', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        },
        onError: (error: any) => {
            Alert.alert('Error', error.request?._response || error.message || 'Failed to create product');
        },
    });

    const onSubmit = (data: ProductFormData) => {
        createMutation.mutate(data);
    };

    return (
        <ScreenWrapper>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
                className="flex-1"
            >
                <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                    <View className="mb-6">
                        <Text className="text-3xl font-bold text-primary">Sell Item</Text>
                        <Text className="text-slate-500">Create a new listing</Text>
                    </View>

                    <Card>
                        <TouchableOpacity onPress={pickImage} className="mb-6 h-48 bg-slate-100 rounded-xl items-center justify-center overflow-hidden border-2 border-dashed border-slate-300">
                            {image ? (
                                <Image source={{ uri: image }} className="w-full h-full" resizeMode="cover" />
                            ) : (
                                <View className="items-center">
                                    <MaterialCommunityIcons name="camera-plus" size={40} color="#94A3B8" />
                                    <Text className="text-slate-400 mt-2">Tap to add photo</Text>
                                </View>
                            )}
                        </TouchableOpacity>

                        <Controller
                            control={control}
                            name="title"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input
                                    label="Item Title"
                                    placeholder="Vintage Lamp"
                                    onBlur={onBlur}
                                    onChangeText={onChange}
                                    value={value}
                                    error={errors.title?.message}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="price"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input
                                    label="Price ($)"
                                    placeholder="25.00"
                                    onBlur={onBlur}
                                    onChangeText={onChange}
                                    value={value}
                                    keyboardType="numeric"
                                    error={errors.price?.message}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="description"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input
                                    label="Description"
                                    placeholder="Describe your item..."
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
                            title="Publish Listing"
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
            </KeyboardAvoidingView>
        </ScreenWrapper>
    );
}
