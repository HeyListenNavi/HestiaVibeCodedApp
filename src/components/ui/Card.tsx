import React from 'react';
import { View, ViewProps } from 'react-native';
import { twMerge } from 'tailwind-merge';

interface CardProps extends ViewProps {
    children: React.ReactNode;
}

export const Card = ({ children, className, ...props }: CardProps) => {
    return (
        <View
            className={twMerge('bg-white border border-slate-100 rounded-3xl p-5 shadow-sm', className)}
            {...props}
        >
            {children}
        </View>
    );
};
