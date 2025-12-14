import React from 'react';
import { View, Text, Alert } from 'react-native';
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

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
    const router = useRouter();
    const setAuth = useAuthStore((state) => state.setAuth);

    const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const loginMutation = useMutation({
        mutationFn: async (data: LoginFormData) => {
            const response = await client.post<AuthResponse>('/login', data);
            return response.data;
        },
        onSuccess: (data) => {
            setAuth(data.access_token, data.user);
        },
        onError: (error: any) => {
            Alert.alert('Login Failed', error.message || 'Something went wrong');
        },
    });

    const onSubmit = (data: LoginFormData) => {
        loginMutation.mutate(data);
    };

    return (
        <ScreenWrapper className="justify-center">
            <View className="mb-8 items-center">
                <Text className="text-3xl font-bold text-primary mb-2">Hestia</Text>
                <Text className="text-slate-500">Welcome back!</Text>
            </View>

            <Card>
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

                <Button
                    title="Login"
                    onPress={handleSubmit(onSubmit)}
                    isLoading={loginMutation.isPending}
                    className="mt-2"
                />
            </Card>

            <View className="flex-row justify-center mt-6">
                <Text className="text-slate-500">Don't have an account? </Text>
                <Link href="/(auth)/register" asChild>
                    <Text className="text-primary font-bold">Register</Text>
                </Link>
            </View>
        </ScreenWrapper>
    );
}
