import React from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Check, X, Info, Users, LayoutGrid } from 'lucide-react-native';
import { SessionGroup } from '@/types/timetable';
import { useTimetableStore } from '@/store/timetable-store';
import { cn } from '@/lib/utils';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MotionScale } from '@/lib/motion';

export interface GroupPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectGroup?: (group: SessionGroup) => void;
}

export const GroupPickerModal: React.FC<GroupPickerModalProps> = ({
  visible,
  onClose,
  onSelectGroup,
}) => {
  const { t } = useTranslation();
  const { selectedGroup, setSelectedGroup, sessions } = useTimetableStore();

  const handleSelect = (group: SessionGroup) => {
    setSelectedGroup(group);
    onSelectGroup?.(group);
  };

  // Dynamically extract all distinct groups present in sessions (e.g. G1, G2, G3, Section A...)
  const dynamicGroups = React.useMemo(() => {
    const set = new Set<string>();
    sessions.forEach((s) => {
      if (s.group && s.group.trim() !== '' && s.group !== 'ALL') {
        set.add(s.group.trim());
      }
    });
    const list = Array.from(set);
    list.sort();
    return list;
  }, [sessions]);

  const groupOptions = [
    ...dynamicGroups.map((grp) => {
      const count = sessions.filter((s) => s.group === 'ALL' || s.group === grp).length;
      const isStandardG = grp.startsWith('G') && !isNaN(Number(grp.slice(1)));
      return {
        id: grp as SessionGroup,
        badge: grp,
        title: isStandardG ? `Groupe ${grp.slice(1)}` : grp,
        subtitle: `${count} séances programmées`,
        desc: `Cours magistraux + séances de TD/TP (${grp})`,
        Icon: Users,
      };
    }),
    {
      id: 'ALL' as SessionGroup,
      badge: 'Tous',
      title: 'Toute la promotion',
      subtitle: `${sessions.length} séances au total`,
      desc: 'Vue globale sans filtrage (Section complète)',
      Icon: LayoutGrid,
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-ink/60 justify-end">
        <Pressable className="flex-1" onPress={onClose} />

        <View className="bg-surface rounded-t-[28px] pt-3 pb-8 px-5 border-t border-border shadow-2xl max-h-[90%]">
          {/* Drag Handle */}
          <View className="items-center mb-2">
            <View className="w-12 h-1.5 rounded-full bg-border" />
          </View>

          {/* Top Bar - Stitch Screen #3 */}
          <View className="flex-row items-center justify-between pb-3 border-b border-border/50">
            <Text className="text-[11px] font-bold text-ink-soft uppercase tracking-wider">
              Changement de groupe
            </Text>

            <PressableScale
              onPress={onClose}
              scaleTo={MotionScale.button}
              haptic="selection"
              className="w-8 h-8 rounded-full bg-muted items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel={t('common.close', 'Fermer')}
            >
              <X size={16} color="#6B6258" />
            </PressableScale>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} className="pt-4">
            {/* Headline */}
            <View className="mb-4">
              <Text className="text-xl font-extrabold text-ink text-start">
                Choisis ton groupe
              </Text>
              <Text className="text-xs text-ink-soft text-start mt-0.5 leading-4">
                Sélectionne ton groupe de TD et TP pour filtrer automatiquement tes cours.
              </Text>
            </View>

            {/* Radio Group Options - Stitch Screen #3 */}
            <View className="gap-3 mb-5">
              {groupOptions.map((opt) => {
                const isSelected = selectedGroup === opt.id;
                return (
                  <PressableScale
                    key={opt.id}
                    onPress={() => handleSelect(opt.id)}
                    scaleTo={MotionScale.card}
                    haptic="selection"
                    className={cn(
                      'flex-row items-center justify-between p-4 rounded-2xl border-2 transition-all',
                      isSelected
                        ? 'bg-secondary-fixed/40 border-primary shadow-xs'
                        : 'bg-white border-border/80'
                    )}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <View className="flex-row items-center flex-1 pr-3">
                      {/* Avatar Badge */}
                      <View
                        className={cn(
                          'w-12 h-12 rounded-full items-center justify-center me-3.5 shadow-xs',
                          isSelected
                            ? 'bg-primary text-white'
                            : 'bg-muted border border-border/70'
                        )}
                      >
                        <Text
                          className={cn(
                            'text-base font-extrabold',
                            isSelected ? 'text-white' : 'text-ink-soft'
                          )}
                        >
                          {opt.badge}
                        </Text>
                      </View>

                      {/* Labels */}
                      <View className="flex-1">
                        <Text className="text-base font-extrabold text-ink text-start">
                          {opt.title}
                        </Text>
                        <Text className="text-xs font-semibold text-primary text-start mt-0.5">
                          {opt.subtitle}
                        </Text>
                        <Text className="text-[11px] text-ink-soft text-start mt-0.5 leading-4">
                          {opt.desc}
                        </Text>
                      </View>
                    </View>

                    {/* Radio Indicator */}
                    <View
                      className={cn(
                        'w-6 h-6 rounded-full items-center justify-center border',
                        isSelected
                          ? 'bg-primary border-primary'
                          : 'border-border bg-muted'
                      )}
                    >
                      {isSelected && (
                        <Check size={14} color="#FFFFFF" strokeWidth={3} />
                      )}
                    </View>
                  </PressableScale>
                );
              })}
            </View>

            {/* Info Hint Callout - Stitch Screen #3 */}
            <View className="bg-surface-container-low px-4 py-3 rounded-2xl flex-row items-start gap-2.5 mb-5 border border-border/60">
              <Info size={16} color="#006861" className="mt-0.5" />
              <Text className="text-xs text-ink-soft flex-1 leading-4 text-start">
                Tu pourras modifier ce réglage à tout moment dans tes paramètres ou depuis le haut de ton planning.
              </Text>
            </View>

            {/* Bottom Primary Button: Terminé */}
            <PressableScale
              onPress={onClose}
              scaleTo={MotionScale.button}
              haptic="selection"
              className="w-full h-13 py-3.5 rounded-full bg-primary flex-row items-center justify-center shadow-md min-h-[48px]"
            >
              <Text className="text-base font-bold text-white">
                Terminé
              </Text>
            </PressableScale>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
