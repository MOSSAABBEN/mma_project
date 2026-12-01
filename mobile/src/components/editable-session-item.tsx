import React, { useState } from 'react';
import {
  View,
  Text,
} from 'react-native';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MotionScale } from '@/lib/motion';
import { useTranslation } from 'react-i18next';
import {
  Trash2,
  ChevronUp,
  AlertTriangle,
  Clock,
  DoorOpen,
  User,
  CheckCircle2,
  Edit2,
  ChevronRight,
  UserPlus,
} from 'lucide-react-native';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Session, SessionType, SessionGroup, DayOfWeek } from '@/types/timetable';
import { useTimetableStore } from '@/store/timetable-store';
import { cn } from '@/lib/utils';

export interface EditableSessionItemProps {
  session: Session;
  onUpdate: (updated: Session) => void;
  onDelete: (id: string) => void;
  initiallyExpanded?: boolean;
}

export const EditableSessionItem: React.FC<EditableSessionItemProps> = ({
  session,
  onUpdate,
  onDelete,
  initiallyExpanded = false,
}) => {
  const { t } = useTranslation();
  const { sessions } = useTimetableStore();
  const [expanded, setExpanded] = useState(initiallyExpanded);

  const days: DayOfWeek[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
  ];

  const types: SessionType[] = ['cours', 'td', 'tp'];

  const groups: SessionGroup[] = React.useMemo(() => {
    const set = new Set<string>();
    sessions.forEach((s) => {
      if (s.group && s.group.trim() !== '' && s.group !== 'ALL') {
        set.add(s.group.trim());
      }
    });
    if (session.group && session.group !== 'ALL') {
      set.add(session.group);
    }
    const list = Array.from(set);
    list.sort();
    return ['ALL', ...list];
  }, [sessions, session.group]);

  const handleFieldChange = <K extends keyof Session>(field: K, value: Session[K]) => {
    onUpdate({
      ...session,
      [field]: value,
    });
  };

  const isLowConfidence = session.confidence === 'low' || !session.teacher || !session.room;

  const getTypeBarColor = () => {
    if (isLowConfidence) return 'bg-[#CC4A0E]';
    switch (session.type) {
      case 'cours':
        return 'bg-cours';
      case 'td':
        return 'bg-td';
      case 'tp':
      default:
        return 'bg-tp';
    }
  };

  const getTypeBadgeStyle = () => {
    switch (session.type) {
      case 'cours':
        return 'bg-cours-soft text-cours';
      case 'td':
        return 'bg-td-soft text-td';
      case 'tp':
      default:
        return 'bg-tp-soft text-tp';
    }
  };

  const getTypeColorHex = () => {
    switch (session.type) {
      case 'cours':
        return '#0F766E';
      case 'td':
        return '#6D28D9';
      case 'tp':
      default:
        return '#C2410C';
    }
  };

  return (
    <View
      className={cn(
        'rounded-2xl border bg-surface mb-3 overflow-hidden shadow-2xs relative',
        isLowConfidence ? 'border-amber-500/40' : 'border-border/80'
      )}
    >
      {/* Stitch Left Colored Accent Bar */}
      <View className={cn('w-1.5 self-stretch rounded-r-full absolute left-0 top-0 bottom-0', getTypeBarColor())} />

      {/* Header Summary Row (Shopify / Stitch style) */}
      <PressableScale
        onPress={() => setExpanded(!expanded)}
        scaleTo={MotionScale.card}
        haptic="selection"
        className="p-3.5 ps-4 flex-col"
        accessibilityRole="button"
        accessibilityLabel={`${session.module}, ${session.type}`}
      >
        {/* Top Row: Time & Validation Status */}
        <View className="flex-row items-center justify-between mb-1.5">
          <View className="flex-row items-center gap-1.5">
            <Clock size={13} color="#6B6258" />
            <Text className="text-xs font-bold text-ink tabular-nums">
              {session.start} — {session.end}
            </Text>
          </View>

          {isLowConfidence ? (
            <View className="flex-row items-center bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
              <AlertTriangle size={11} color="#B45309" />
              <Text className="text-[10px] font-bold text-amber-900 ms-1">
                {!session.teacher
                  ? t('review.missingTeacher', 'Enseignant manquant')
                  : !session.room
                  ? t('review.missingRoom', 'Salle manquante')
                  : t('review.attentionRequired', 'Attention requise')}
              </Text>
            </View>
          ) : (
            <View className="flex-row items-center gap-1">
              <CheckCircle2 size={13} color="#0F766E" strokeWidth={2.5} />
              <Text className="text-xs font-bold text-emerald-700">
                {t('review.validated', 'Validé')}
              </Text>
            </View>
          )}
        </View>

        {/* Middle Row: Module Name & Badges */}
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center gap-2 flex-1 me-2 min-w-0">
            <Text className="text-base font-black text-ink tracking-tight truncate" numberOfLines={1}>
              {session.module || t('review.moduleNamePlaceholder', 'Nouveau module')}
            </Text>

            <View className={cn(getTypeBadgeStyle(), 'px-2 py-0.5 rounded-full')}>
              <Text className="text-[10px] font-black uppercase tracking-wider">
                {t(`types.${session.type}`, { defaultValue: session.type.toUpperCase() })}
              </Text>
            </View>

            {session.group !== 'ALL' && (
              <View className="bg-muted px-2 py-0.5 rounded-md">
                <Text className="text-[10px] font-bold text-ink">
                  {session.group}
                </Text>
              </View>
            )}
          </View>

          {/* Edit / Expand Button */}
          <View className="w-7 h-7 rounded-full bg-muted/70 items-center justify-center">
            {expanded ? (
              <ChevronUp size={15} color="#1F1B16" />
            ) : (
              <Edit2 size={13} color="#6B6258" />
            )}
          </View>
        </View>

        {/* Bottom Metadata Row: Teacher & Room */}
        <View className="flex-row items-center justify-between pt-0.5">
          <View className="flex-row items-center gap-1.5 flex-1 me-2 min-w-0">
            <User size={13} color="#6B6258" />
            <Text className="text-xs font-medium text-ink-soft truncate" numberOfLines={1}>
              {session.teacher || t('common.unassigned', 'Enseignant non assigné')}
            </Text>
          </View>

          <View className="bg-muted/70 px-2 py-0.5 rounded-lg flex-row items-center gap-1 shrink-0">
            <DoorOpen size={13} color={getTypeColorHex()} />
            <Text className="text-xs font-bold text-ink">
              {session.room || t('common.unassigned', 'Salle à désigner')}
            </Text>
          </View>
        </View>

        {/* Stitch Warning Call-to-Action Bar for Missing Data */}
        {isLowConfidence && !expanded && (
          <View className="mt-2.5 pt-2 border-t border-amber-500/20 flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5">
              <UserPlus size={13} color="#B45309" />
              <Text className="text-[11px] font-bold text-amber-900">
                {t('review.tapToComplete', 'Appuyer pour compléter les informations')}
              </Text>
            </View>
            <ChevronRight size={14} color="#B45309" />
          </View>
        )}
      </PressableScale>

      {/* Expanded Edit Form */}
      {expanded && (
        <View className="p-4 pt-3 border-t border-border/60 bg-surface flex-col space-y-4">
          {/* Module Name Input */}
          <Input
            label={t('common.module', 'Module')}
            value={session.module}
            onChangeText={(text) => handleFieldChange('module', text)}
            placeholder={t('review.moduleNamePlaceholder', 'Ex: COMPIL2')}
          />

          {/* Session Type Selector Pills */}
          <View className="flex-col mt-2">
            <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider mb-2">
              {t('common.type', 'Type de séance')}
            </Text>
            <View className="flex-row gap-2">
              {types.map((type) => {
                const isSelected = session.type === type;
                return (
                  <PressableScale
                    key={type}
                    onPress={() => handleFieldChange('type', type)}
                    scaleTo={MotionScale.chip}
                    haptic="selection"
                    className={cn(
                      'flex-1 py-2 px-3 rounded-xl border items-center justify-center min-h-[44px]',
                      isSelected
                        ? 'bg-primary border-primary'
                        : 'bg-muted/70 border-border'
                    )}
                  >
                    <Text
                      className={cn(
                        'text-xs font-bold uppercase',
                        isSelected ? 'text-white' : 'text-ink-soft'
                      )}
                    >
                      {t(`types.${type}`, { defaultValue: type.toUpperCase() })}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>
          </View>

          {/* Group Selector Pills */}
          <View className="flex-col mt-2">
            <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider mb-2">
              {t('common.group', 'Groupe')}
            </Text>
            <View className="flex-row gap-2">
              {groups.map((group) => {
                const isSelected = session.group === group;
                return (
                  <PressableScale
                    key={group}
                    onPress={() => handleFieldChange('group', group)}
                    scaleTo={MotionScale.chip}
                    haptic="selection"
                    className={cn(
                      'flex-1 py-2 px-3 rounded-xl border items-center justify-center min-h-[44px]',
                      isSelected
                        ? 'bg-primary border-primary'
                        : 'bg-muted/70 border-border'
                    )}
                  >
                    <Text
                      className={cn(
                        'text-xs font-bold',
                        isSelected ? 'text-white' : 'text-ink-soft'
                      )}
                    >
                      {group === 'ALL' ? t('common.all', 'Tous') : group}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>
          </View>

          {/* Day Selector Pills */}
          <View className="flex-col mt-2">
            <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider mb-2">
              {t('common.day', 'Jour')}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {days.map((day) => {
                const isSelected = session.day === day;
                return (
                  <PressableScale
                    key={day}
                    onPress={() => handleFieldChange('day', day)}
                    scaleTo={MotionScale.chip}
                    haptic="selection"
                    className={cn(
                      'px-3.5 py-2 rounded-xl border min-h-[40px] items-center justify-center',
                      isSelected
                        ? 'bg-primary border-primary'
                        : 'bg-muted/70 border-border'
                    )}
                  >
                    <Text
                      className={cn(
                        'text-xs font-bold capitalize',
                        isSelected ? 'text-white' : 'text-ink-soft'
                      )}
                    >
                      {t(`daysShort.${day}`, { defaultValue: t(`days.${day}`) })}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>
          </View>

          {/* Time Inputs Row */}
          <View className="flex-row gap-3 mt-2">
            <View className="flex-1">
              <Input
                label={t('common.startTime', 'Début')}
                value={session.start}
                onChangeText={(text) => handleFieldChange('start', text)}
                placeholder="08:00"
              />
            </View>
            <View className="flex-1">
              <Input
                label={t('common.endTime', 'Fin')}
                value={session.end}
                onChangeText={(text) => handleFieldChange('end', text)}
                placeholder="09:30"
              />
            </View>
          </View>

          {/* Room and Teacher Inputs */}
          <View className="mt-2">
            <Input
              label={t('common.room', 'Salle')}
              value={session.room || ''}
              onChangeText={(text) => handleFieldChange('room', text || null)}
              placeholder={t('review.roomPlaceholder', 'Ex: S21, TP10, Amphi 3')}
            />
          </View>

          <View className="mt-2">
            <Input
              label={t('common.teacher', 'Enseignant')}
              value={session.teacher || ''}
              onChangeText={(text) => handleFieldChange('teacher', text || null)}
              placeholder={t('review.teacherPlaceholder', 'Ex: M. Boudeliou Othman')}
            />
          </View>

          {/* Actions: Save & Delete */}
          <View className="flex-row items-center justify-between pt-3 border-t border-border/60">
            <PressableScale
              onPress={() => onDelete(session.id)}
              scaleTo={MotionScale.button}
              haptic="error"
              className="flex-row items-center p-2 rounded-xl"
              accessibilityRole="button"
              accessibilityLabel={t('common.delete', 'Supprimer')}
            >
              <Trash2 size={16} color="#DC2626" />
              <Text className="text-xs font-bold text-danger ms-1.5">
                {t('common.delete', 'Supprimer')}
              </Text>
            </PressableScale>

            <Button
              variant="default"
              size="sm"
              label={t('common.done', 'Terminé')}
              onPress={() => setExpanded(false)}
            />
          </View>
        </View>
      )}
    </View>
  );
};
