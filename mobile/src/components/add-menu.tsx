import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  I18nManager,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  useReducedMotion,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Camera,
  FileText,
  QrCode,
  Hash,
} from 'lucide-react-native';
import { cn } from '@/lib/utils';
import { PressableScale } from '@/components/ui/pressable-scale';
import {
  MotionScale,
  SpringConfig,
  MotionDuration,
  MotionEasing,
  MotionOffset,
} from '@/lib/motion';

export interface AddMenuProps {
  className?: string;
  onOpenImport?: () => void;
  onOpenJoin?: (mode: 'code' | 'scan') => void;
}

interface MenuItemData {
  id: string;
  icon: any;
  label: string;
  isHero: boolean;
}

const AnimatedActionItem: React.FC<{
  item: MenuItemData;
  index: number;
  total: number;
  isOpen: boolean;
  onPress: () => void;
  isRTL: boolean;
  shouldReduceMotion: boolean | null;
}> = ({ item, index, total, isOpen, onPress, isRTL, shouldReduceMotion }) => {
  const itemOpacity = useSharedValue<number>(0);
  const itemTranslateY = useSharedValue<number>(MotionOffset.slideUp);

  useEffect(() => {
    // Reverse index so the item closest to FAB (bottom-most) appears first
    const reverseIndex = total - 1 - index;
    const delay = reverseIndex * MotionDuration.stagger.default;

    if (isOpen) {
      if (shouldReduceMotion) {
        itemOpacity.value = withDelay(
          delay,
          withTiming(1, { duration: MotionDuration.transition.default })
        );
        itemTranslateY.value = 0;
      } else {
        itemOpacity.value = withDelay(
          delay,
          withTiming(1, { duration: MotionDuration.transition.fast })
        );
        itemTranslateY.value = withDelay(
          delay,
          withSpring(0, SpringConfig.snappy)
        );
      }
    } else {
      itemOpacity.value = withTiming(0, { duration: MotionDuration.micro.fast });
      itemTranslateY.value = withTiming(MotionOffset.slideUp, {
        duration: MotionDuration.micro.fast,
      });
    }
  }, [isOpen, index, total, shouldReduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: itemOpacity.value,
    transform: [{ translateY: itemTranslateY.value }],
  }));

  const IconComponent = item.icon;

  return (
    <Animated.View style={animatedStyle}>
      <PressableScale
        onPress={onPress}
        scaleTo={MotionScale.button}
        haptic="selection"
        style={{
          flexDirection: isRTL ? 'row-reverse' : 'row',
          alignItems: 'center',
        }}
        accessibilityRole="button"
        accessibilityLabel={item.label}
      >
        {/* Action Label Pill */}
        <View
          className="bg-white px-4 py-2.5 rounded-full shadow-md border border-border/60"
          style={{
            [isRTL ? 'marginStart' : 'marginEnd']: 12,
          }}
        >
          <Text className="text-sm font-bold text-ink">
            {item.label}
          </Text>
        </View>

        {/* Circular Icon Button 56x56 */}
        <View
          className={cn(
            'w-14 h-14 rounded-full items-center justify-center shadow-md',
            item.isHero
              ? 'bg-secondary-fixed'
              : 'bg-white border border-border/80'
          )}
        >
          <IconComponent
            size={24}
            color="#CC4A0E"
            strokeWidth={2.2}
          />
        </View>
      </PressableScale>
    </Animated.View>
  );
};

export const AddMenu: React.FC<AddMenuProps> = ({
  className,
  onOpenImport,
  onOpenJoin,
}) => {
  const { t } = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const isRTL = I18nManager.isRTL;
  const shouldReduceMotion = useReducedMotion();

  // Rotate + icon into × (0deg -> 45deg)
  const rotation = useSharedValue<number>(0);
  const backdropOpacity = useSharedValue<number>(0);

  useEffect(() => {
    if (isOpen) {
      if (shouldReduceMotion) {
        rotation.value = 45;
        backdropOpacity.value = withTiming(1, {
          duration: MotionDuration.transition.default,
        });
      } else {
        rotation.value = withSpring(45, SpringConfig.snappy);
        backdropOpacity.value = withTiming(1, {
          duration: MotionDuration.transition.default,
          easing: MotionEasing.outCubic,
        });
      }
    } else {
      if (shouldReduceMotion) {
        rotation.value = 0;
        backdropOpacity.value = withTiming(0, {
          duration: MotionDuration.transition.fast,
        });
      } else {
        rotation.value = withSpring(0, SpringConfig.snappy);
        backdropOpacity.value = withTiming(0, {
          duration: MotionDuration.transition.fast,
        });
      }
    }
  }, [isOpen, shouldReduceMotion]);

  const handleOpen = () => {
    setModalVisible(true);
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      setModalVisible(false);
    }, MotionDuration.transition.default);
  };

  const handleAction = (id: string) => {
    handleClose();
    if (id === 'photo' || id === 'pdf') {
      setTimeout(() => {
        onOpenImport?.();
      }, MotionDuration.transition.default);
      return;
    }

    if (id === 'scan-qr') {
      setTimeout(() => {
        onOpenJoin?.('scan');
      }, MotionDuration.transition.default);
      return;
    }

    if (id === 'code') {
      setTimeout(() => {
        onOpenJoin?.('code');
      }, MotionDuration.transition.default);
      return;
    }
  };

  const menuItems: MenuItemData[] = [
    {
      id: 'photo',
      icon: Camera,
      label: 'Importer une photo',
      isHero: true,
    },
    {
      id: 'pdf',
      icon: FileText,
      label: 'Importer un PDF',
      isHero: false,
    },
    {
      id: 'scan-qr',
      icon: QrCode,
      label: 'Scanner un QR',
      isHero: false,
    },
    {
      id: 'code',
      icon: Hash,
      label: 'Saisir un code',
      isHero: false,
    },
  ];

  const animatedFabIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  return (
    <>
      {/* Floating Action Button (FAB) on screen */}
      <View
        className={cn('absolute bottom-5 z-40', className)}
        style={{
          [isRTL ? 'left' : 'right']: 20,
        }}
      >
        <PressableScale
          onPress={handleOpen}
          scaleTo={MotionScale.button}
          haptic="selection"
          className="w-14 h-14 rounded-full bg-primary shadow-xl items-center justify-center elevation-6"
          accessibilityRole="button"
          accessibilityLabel={t('addMenu.title', 'Ajouter')}
        >
          <Animated.View style={animatedFabIconStyle}>
            <Plus size={28} color="#FFFFFF" strokeWidth={2.5} />
          </Animated.View>
        </PressableScale>
      </View>

      {/* Expanded Modal Overlay - Stitch Screen #17 */}
      {modalVisible && (
        <Modal
          visible={modalVisible}
          transparent
          animationType="none"
          onRequestClose={handleClose}
        >
          <View
            className="flex-1 justify-end"
            style={{
              paddingBottom: Platform.OS === 'ios' ? 44 : 28,
              paddingHorizontal: 20,
            }}
          >
            {/* Dimmed Backdrop Fade */}
            <Animated.View
              style={[
                backdropAnimatedStyle,
                {
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(31, 27, 22, 0.45)',
                },
              ]}
            >
              <Pressable
                style={{ flex: 1 }}
                onPress={handleClose}
                accessibilityRole="button"
                accessibilityLabel={t('common.close', 'Fermer')}
              />
            </Animated.View>

            {/* Action items stack aligned to the FAB corner */}
            <View
              className="mb-4 flex-col gap-3.5 z-50"
              style={{
                alignItems: isRTL ? 'flex-start' : 'flex-end',
              }}
            >
              {menuItems.map((item, index) => (
                <AnimatedActionItem
                  key={item.id}
                  item={item}
                  index={index}
                  total={menuItems.length}
                  isOpen={isOpen}
                  onPress={() => handleAction(item.id)}
                  isRTL={isRTL}
                  shouldReduceMotion={shouldReduceMotion}
                />
              ))}
            </View>

            {/* Rotated Terracotta 'X' FAB inside modal */}
            <View
              className="z-50"
              style={{
                alignItems: isRTL ? 'flex-start' : 'flex-end',
              }}
            >
              <PressableScale
                onPress={handleClose}
                scaleTo={MotionScale.button}
                haptic="selection"
                className="w-14 h-14 rounded-full bg-primary shadow-2xl items-center justify-center elevation-8"
                accessibilityRole="button"
                accessibilityLabel={t('common.close', 'Fermer')}
              >
                <Animated.View style={animatedFabIconStyle}>
                  <Plus size={28} color="#FFFFFF" strokeWidth={2.5} />
                </Animated.View>
              </PressableScale>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
};
