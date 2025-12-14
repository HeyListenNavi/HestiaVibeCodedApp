import React from 'react';
import { View, Text, Alert, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter, Link } from 'expo-router';
import { useMutation } from '@tanstack/react-query';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { useAuthStore } from '@/store/auth';
import { AuthResponse } from '@/types/api';

const registerSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    password_confirmation: z.string(),
}).refine((data) => data.password === data.password_confirmation, {
    message: "Passwords don't match",
    path: ["password_confirmation"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
    const router = useRouter();
    const setAuth = useAuthStore((state) => state.setAuth);

    const { control, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    const registerMutation = useMutation({
        mutationFn: async (data: RegisterFormData) => {
            const payload = { ...data, role: 'resident' }; // Default role
            const response = await client.post<AuthResponse>('/register', payload);
            return response.data;
        },
        onSuccess: (data) => {
            setAuth(data.access_token, data.user);
        },
        onError: (error: any) => {
            const msg = error.response?.data?.message || error.message || 'Registration failed';
            Alert.alert('Error', msg);
        },
    });

    const onSubmit = (data: RegisterFormData) => {
        registerMutation.mutate(data);
    };

    return (
        <ScreenWrapper className="justify-center">
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
                <View className="mb-8 items-center">
                    <Text className="text-3xl font-bold text-primary mb-2">Create Account</Text>
                    <Text className="text-slate-500">Join the community</Text>
                </View>

                <Card>
                    <Controller
                        control={control}
                        name="name"
                        render={({ field: { onChange, onBlur, value } }) => (
                            <Input
                                label="Full Name"
                                placeholder="John Doe"
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                error={errors.name?.message}
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="email"
                        render={({ field: { onChange, onBlur, value } }) => (
                            <Input
                                label="Email"
                                placeholder="user@example.com"
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                error={errors.email?.message}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="password"
                        render={({ field: { onChange, onBlur, value } }) => (
                            <Input
                                label="Password"
                                placeholder="••••••••"
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                error={errors.password?.message}
                                secureTextEntry
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="password_confirmation"
                        render={({ field: { onChange, onBlur, value } }) => (
                            <Input
                                label="Confirm Password"
                                placeholder="••••••••"
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                error={errors.password_confirmation?.message}
                                secureTextEntry
                            />
                        )}
                    />

                    <Button
                        title="Register"
                        onPress={handleSubmit(onSubmit)}
                        isLoading={registerMutation.isPending}
                        className="mt-2"
                    />
                </Card>

                <View className="flex-row justify-center mt-6 mb-4">
                    <Text className="text-slate-500">Already have an account? </Text>
                    <Link href="/(auth)/login" asChild>
                        <Text className="text-primary font-bold">Login</Text>
                    </Link>
                </View>
            </ScrollView>
        </ScreenWrapper>
    );
}
