import React from 'react';
import { View, Text, type ViewProps } from 'react-native';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'flex-row items-center justify-center rounded-full px-3 py-1 self-start',
  {
    variants: {
      variant: {
        default: 'bg-primary-soft',
        outline: 'border border-border bg-surface',
        muted: 'bg-muted',
        cours: 'bg-cours-soft border border-cours/20',
        td: 'bg-td-soft border border-td/20',
        tp: 'bg-tp-soft border border-tp/20',
        warning: 'bg-warning/15 border border-warning/30',
        success: 'bg-success/15 border border-success/30',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const badgeTextVariants = cva('text-xs font-bold uppercase tracking-wider', {
  variants: {
    variant: {
      default: 'text-primary',
      outline: 'text-ink-soft',
      muted: 'text-ink-soft',
      cours: 'text-cours',
      td: 'text-td',
      tp: 'text-tp',
      warning: 'text-warning',
      success: 'text-success',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface BadgeProps
  extends ViewProps,
    VariantProps<typeof badgeVariants> {
  label?: string;
  className?: string;
  textClassName?: string;
  children?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant,
  className,
  textClassName,
  label,
  children,
  ...props
}) => {
  return (
    <View className={cn(badgeVariants({ variant }), className)} {...props}>
      {label ? (
        <Text className={cn(badgeTextVariants({ variant }), textClassName)}>
          {label}
        </Text>
      ) : (
        children
      )}
    </View>
  );
};
