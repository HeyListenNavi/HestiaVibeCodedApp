import React, { forwardRef } from 'react';
import { TextInput, TextInputProps, View, Text } from 'react-native';
import { twMerge } from 'tailwind-merge';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
    ({ label, error, className, ...props }, ref) => {
        return (
            <View className="mb-4">
                {label && (
                    <Text className="text-slate-800 font-medium mb-1.5 ml-1">{label}</Text>
                )}
                <TextInput
                    ref={ref}
                    className={twMerge(
                        'bg-slate-50 border border-transparent rounded-xl p-4 text-slate-800 placeholder:text-slate-400',
                        'focus:border-primary',
                        error && 'border-red-500',
                        className
                    )}
                    placeholderTextColor="#94A3B8"
                    {...props}
                />
                {error && (
                    <Text className="text-red-500 text-sm mt-1 ml-1">{error}</Text>
                )}
            </View>
        );
    }
);
