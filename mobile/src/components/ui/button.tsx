import React from 'react';
import {
  Text,
  ActivityIndicator,
  type PressableProps,
} from 'react-native';
import { cva, type VariantProps } from 'class-variance-authority';
import { PressableScale } from './pressable-scale';
import { MotionScale } from '@/lib/motion';
import { HapticLevel } from '@/lib/haptics';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'flex-row items-center justify-center rounded-full min-h-[48px] px-6 active:opacity-90 transition-opacity',
  {
    variants: {
      variant: {
        default: 'bg-primary active:bg-primary-pressed',
        secondary: 'bg-muted active:bg-border',
        outline: 'border border-border bg-surface active:bg-muted',
        ghost: 'bg-transparent active:bg-muted',
        soft: 'bg-primary-soft active:opacity-80',
        danger: 'bg-danger active:opacity-80',
      },
      size: {
        default: 'h-[52px] px-6 py-3',
        sm: 'h-[40px] px-4 py-2 min-h-[40px]',
        lg: 'h-[56px] px-8 py-4',
        icon: 'h-[48px] w-[48px] p-0 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const buttonTextVariants = cva('font-bold text-base text-center', {
  variants: {
    variant: {
      default: 'text-surface',
      secondary: 'text-ink',
      outline: 'text-ink',
      ghost: 'text-ink',
      soft: 'text-primary',
      danger: 'text-surface',
    },
    size: {
      default: 'text-base',
      sm: 'text-sm font-semibold',
      lg: 'text-lg',
      icon: 'text-base',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

export interface ButtonProps
  extends PressableProps,
    VariantProps<typeof buttonVariants> {
  label?: string;
  loading?: boolean;
  haptic?: HapticLevel;
  children?: React.ReactNode;
  className?: string;
  textClassName?: string;
}

export const Button = React.forwardRef<any, ButtonProps>(
  (
    {
      className,
      textClassName,
      variant,
      size,
      label,
      loading = false,
      disabled,
      haptic = 'selection',
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <PressableScale
        ref={ref}
        disabled={isDisabled}
        scaleTo={isDisabled ? 1 : MotionScale.button}
        haptic={isDisabled ? 'none' : haptic}
        className={cn(
          buttonVariants({ variant, size }),
          isDisabled && 'opacity-50',
          className
        )}
        accessibilityRole="button"
        {...props}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={variant === 'default' || variant === 'danger' ? '#FFFFFF' : '#CC4A0E'}
          />
        ) : label ? (
          <Text className={cn(buttonTextVariants({ variant, size }), textClassName)}>
            {label}
          </Text>
        ) : (
          children
        )}
      </PressableScale>
    );
  }
);

Button.displayName = 'Button';
