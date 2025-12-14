import React from 'react';
import { View, TouchableOpacity, Text, TouchableOpacityProps, ActivityIndicator } from 'react-native';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    isLoading?: boolean;
    textClassName?: string;
    icon?: React.ReactNode;
}

export const Button = ({
    title,
    variant = 'primary',
    isLoading = false,
    className,
    textClassName,
    icon,
    disabled,
    ...props
}: ButtonProps) => {
    const baseStyles = 'p-4 rounded-xl items-center justify-center flex-row';

    const variants = {
        primary: 'bg-primary',
        secondary: 'bg-secondary',
        outline: 'bg-transparent border border-primary',
        ghost: 'bg-transparent',
    };

    const textStyles = {
        primary: 'text-white font-semibold text-base',
        secondary: 'text-white font-semibold text-base',
        outline: 'text-primary font-semibold text-base',
        ghost: 'text-slate-500 font-semibold text-base',
    };

    return (
        <TouchableOpacity
            className={twMerge(
                baseStyles,
                variants[variant],
                (disabled || isLoading) && 'opacity-50',
                className
            )}
            disabled={disabled || isLoading}
            activeOpacity={0.8}
            {...props}
        >
            {isLoading ? (
                <ActivityIndicator size="small" color={variant === 'outline' || variant === 'ghost' ? '#0D486C' : '#FFF'} className="mr-2" />
            ) : (
                icon && <View className="mr-2">{icon}</View>
            )}
            <Text className={twMerge(textStyles[variant], textClassName)}>
                {title}
            </Text>
        </TouchableOpacity>
    );
};
