import React from 'react';
import { View, Text } from 'react-native';
import { CalendarX, Sparkles, PlusCircle } from 'lucide-react-native';
import { Button } from './button';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  icon?: 'calendar' | 'sparkles' | 'plus';
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  icon = 'calendar',
  className,
}) => {
  const renderIcon = () => {
    switch (icon) {
      case 'sparkles':
        return <Sparkles size={32} color="#CC4A0E" strokeWidth={2} />;
      case 'plus':
        return <PlusCircle size={32} color="#CC4A0E" strokeWidth={2} />;
      case 'calendar':
      default:
        return <CalendarX size={32} color="#CC4A0E" strokeWidth={2} />;
    }
  };

  return (
    <View
      className={cn(
        'items-center justify-center p-8 bg-surface rounded-2xl border border-dashed border-border mx-4 my-6',
        className
      )}
    >
      <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center mb-4">
        {renderIcon()}
      </View>
      <Text className="text-xl font-bold text-ink text-center">
        {title}
      </Text>
      <Text className="text-sm text-ink-soft text-center mt-2 mb-6 px-4 leading-5">
        {description}
      </Text>

      <View className="w-full flex-col space-y-3">
        {actionLabel && onAction && (
          <Button
            variant="default"
            size="default"
            label={actionLabel}
            onPress={onAction}
            className="w-full"
          />
        )}
        {secondaryActionLabel && onSecondaryAction && (
          <Button
            variant="ghost"
            size="sm"
            label={secondaryActionLabel}
            onPress={onSecondaryAction}
            className="w-full"
          />
        )}
      </View>
    </View>
  );
};
