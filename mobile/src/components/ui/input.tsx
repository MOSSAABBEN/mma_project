import React from 'react';
import {
  TextInput,
  View,
  Text,
  type TextInputProps,
} from 'react-native';
import { cn } from '@/lib/utils';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  warning?: string;
  className?: string;
  containerClassName?: string;
}

export const Input = React.forwardRef<React.ElementRef<typeof TextInput>, InputProps>(
  (
    {
      className,
      containerClassName,
      label,
      error,
      warning,
      placeholderTextColor = '#6B6258',
      ...props
    },
    ref
  ) => {
    return (
      <View className={cn('flex-col space-y-1.5 w-full', containerClassName)}>
        {label && (
          <Text className="text-sm font-semibold text-ink text-start">
            {label}
          </Text>
        )}
        <TextInput
          ref={ref}
          placeholderTextColor={placeholderTextColor}
          className={cn(
            'h-12 min-h-[44px] px-4 rounded-xl border border-border bg-surface text-ink text-start text-base',
            'focus:border-primary',
            warning && 'border-warning bg-warning/5',
            error && 'border-danger bg-danger/5',
            className
          )}
          {...props}
        />
        {warning && !error && (
          <Text className="text-xs text-warning text-start">{warning}</Text>
        )}
        {error && (
          <Text className="text-xs text-danger text-start">{error}</Text>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';
