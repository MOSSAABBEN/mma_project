import React, { useState } from 'react';
import { View, Text, Switch, ScrollView } from 'react-native';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MotionScale } from '@/lib/motion';
import { useTranslation } from 'react-i18next';
import * as Clipboard from 'expo-clipboard';
import {
  Clock,
  DoorOpen,
  User,
  Users,
  Bell,
  Check,
  Edit3,
  Copy,
  X,
  BookOpen,
} from 'lucide-react-native';
import { BottomSheet } from './ui/bottom-sheet';
import { SessionAbsenceCard } from './absence/session-absence-card';
import { SessionHomeworkCard } from './reminders/session-homework-card';
import { Session } from '@/types/timetable';
import { useTimetableStore } from '@/store/timetable-store';
import { cn } from '@/lib/utils';

export interface SessionDetailSheetProps {
  session: Session | null;
  visible: boolean;
  onClose: () => void;
  onEdit?: (session: Session) => void;
}

export const SessionDetailSheet: React.FC<SessionDetailSheetProps> = ({
  session,
  visible,
  onClose,
  onEdit,
}) => {
  const { t } = useTranslation();
  const { reminders, toggleReminder } = useTimetableStore();
  const [copiedRoom, setCopiedRoom] = useState(false);
  const reminderActive = session ? !!reminders[session.id] : false;

  if (!session) return null;

  const handleCopyRoom = async () => {
    if (!session.room) return;
    await Clipboard.setStringAsync(session.room);
    setCopiedRoom(true);
    setTimeout(() => setCopiedRoom(false), 2000);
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

  const getTypeTextClass = () => {
    switch (session.type) {
      case 'cours':
        return 'text-cours';
      case 'td':
        return 'text-td';
      case 'tp':
      default:
        return 'text-tp';
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} showCloseButton={false} className="max-h-[92%] h-[92%]">
      <View className="flex-1 flex-col pt-1">
        {/* Top Header Row: Sheet Title on Left, Single Close Button on Right */}
        <View className="flex-row items-center justify-between mb-3 pb-2 border-b border-border/40">
          <Text className="text-lg font-black text-ink tracking-tight">
            {t('sessionDetails.title', 'Détails de la séance')}
          </Text>

          <PressableScale
            onPress={onClose}
            scaleTo={MotionScale.button}
            haptic="selection"
            className="w-8 h-8 rounded-full bg-muted/70 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel={t('common.close', 'Fermer')}
          >
            <X size={16} color="#1F1B16" />
          </PressableScale>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Subtitle Row: Type Chip + Time Slot on Left, Module Icon Tile on Right */}
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center gap-2">
            <View className={cn(getTypeBadgeStyle(), 'px-2.5 py-0.5 rounded-full')}>
              <Text className={cn('text-[11px] font-black uppercase tracking-wider', getTypeTextClass())}>
                {t(`types.${session.type}`, { defaultValue: session.type.toUpperCase() })}
              </Text>
            </View>

            <View className="flex-row items-center gap-1">
              <Clock size={13} color="#6B6258" />
              <Text className="text-xs font-bold text-ink-soft tabular-nums">
                {session.start} — {session.end}
              </Text>
            </View>
          </View>

          {/* Module Icon Tile */}
          <View className="w-9 h-9 rounded-xl bg-muted/60 items-center justify-center border border-border/50">
            <BookOpen size={16} color={getTypeColorHex()} />
          </View>
        </View>

        {/* Big Module Title */}
        <Text className="text-3xl font-black text-ink text-start tracking-tight mb-4">
          {session.module}
        </Text>

        {/* Stitch Grouped Metadata Card (Salle, Enseignant, Groupe, Rappel) */}
        <View className="bg-background/90 border border-border/70 rounded-2xl p-4 flex-col gap-3.5 mb-5 shadow-2xs">
          {/* Row 1: Salle */}
          <View className="flex-row items-center justify-between pb-3 border-b border-border/50">
            <View className="flex-row items-center gap-3 flex-1 me-2 min-w-0">
              <View className="w-8 h-8 rounded-xl bg-surface items-center justify-center border border-border/60">
                <DoorOpen size={16} color={getTypeColorHex()} />
              </View>
              <View className="flex-col min-w-0 flex-1">
                <Text className="text-[10px] font-bold text-ink-soft uppercase tracking-wider">
                  {t('common.room', 'Salle')}
                </Text>
                <Text className="text-sm font-bold text-ink truncate" numberOfLines={1}>
                  {session.room || t('common.unassigned', 'Salle à désigner')}
                </Text>
              </View>
            </View>

            {session.room && (
              <PressableScale
                onPress={handleCopyRoom}
                scaleTo={MotionScale.chip}
                haptic="success"
                className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-border/80 shadow-2xs"
                accessibilityRole="button"
                accessibilityLabel={t('share.copyCode', 'Copier')}
              >
                {copiedRoom ? (
                  <>
                    <Check size={12} color="#15803D" strokeWidth={2.5} />
                    <Text className="text-[11px] font-bold text-success">
                      {t('share.codeCopied', 'Copié')}
                    </Text>
                  </>
                ) : (
                  <>
                    <Copy size={12} color="#6B6258" />
                    <Text className="text-[11px] font-medium text-ink-soft">
                      {t('common.copy', 'Copier')}
                    </Text>
                  </>
                )}
              </PressableScale>
            )}
          </View>

          {/* Row 2: Enseignant */}
          <View className="flex-row items-center justify-between pb-3 border-b border-border/50">
            <View className="flex-row items-center gap-3 flex-1 min-w-0">
              <View className="w-8 h-8 rounded-xl bg-surface items-center justify-center border border-border/60">
                <User size={16} color={getTypeColorHex()} />
              </View>
              <View className="flex-col min-w-0 flex-1">
                <Text className="text-[10px] font-bold text-ink-soft uppercase tracking-wider">
                  {t('common.teacher', 'Enseignant')}
                </Text>
                <Text className="text-sm font-bold text-ink truncate" numberOfLines={1}>
                  {session.teacher || '—'}
                </Text>
              </View>
            </View>
          </View>

          {/* Row 3: Groupe */}
          <View className="flex-row items-center justify-between pb-3 border-b border-border/50">
            <View className="flex-row items-center gap-3 flex-1 min-w-0">
              <View className="w-8 h-8 rounded-xl bg-surface items-center justify-center border border-border/60">
                <Users size={16} color={getTypeColorHex()} />
              </View>
              <View className="flex-col min-w-0 flex-1">
                <Text className="text-[10px] font-bold text-ink-soft uppercase tracking-wider">
                  {t('common.group', 'Groupe')}
                </Text>
                <Text className="text-sm font-bold text-ink">
                  {session.group === 'ALL'
                    ? t('common.all', 'Tous')
                    : `${t('common.group', 'Groupe')} ${session.group}`}
                </Text>
              </View>
            </View>

            <View className="bg-surface px-2.5 py-0.5 rounded-md border border-border/60">
              <Text className="text-[11px] font-semibold text-ink-soft">
                {session.group === 'ALL' ? 'Promo' : `Section ${session.group}`}
              </Text>
            </View>
          </View>

          {/* Row 4: Rappel de séance with Toggle Switch */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3 flex-1 min-w-0">
              <View className="w-8 h-8 rounded-xl bg-surface items-center justify-center border border-border/60">
                <Bell size={16} color={reminderActive ? '#CC4A0E' : '#6B6258'} />
              </View>
              <View className="flex-col min-w-0 flex-1">
                <Text className="text-[10px] font-bold text-ink-soft uppercase tracking-wider">
                  {t('sessionDetails.reminderTitle', 'Rappel de séance')}
                </Text>
                <Text className="text-sm font-bold text-ink">
                  {reminderActive ? t('sessionDetails.reminderSet', '30 min avant') : t('sessionDetails.reminderOff', 'Désactivé')}
                </Text>
              </View>
            </View>

            <Switch
              value={reminderActive}
              onValueChange={() => {
                toggleReminder(session.id);
              }}
              trackColor={{ false: '#E8E1D8', true: '#CC4A0E' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Absence Tracking Card (Only for TD & TP) */}
        {(session.type === 'td' || session.type === 'tp') && (
          <SessionAbsenceCard moduleName={session.module} type={session.type} />
        )}

        {/* Homework & Smart Reminders Card */}
        <SessionHomeworkCard session={session} />

        {/* Stitch Bottom Actions: Modifier (Primary) + Fermer (Secondary) */}
        <View className="flex-col gap-2.5 mt-4 mb-2">
          {onEdit && (
            <PressableScale
              onPress={() => {
                onClose();
                onEdit(session);
              }}
              scaleTo={MotionScale.button}
              haptic="selection"
              className="w-full h-13 rounded-full bg-primary flex-row items-center justify-center shadow-xs"
              accessibilityRole="button"
            >
              <Edit3 size={17} color="#FFFFFF" />
              <Text className="ms-2 font-bold text-base text-white">
                {t('sessionDetails.edit', 'Modifier')}
              </Text>
            </PressableScale>
          )}

          <PressableScale
            onPress={onClose}
            scaleTo={MotionScale.button}
            haptic="selection"
            className="w-full h-13 rounded-full bg-muted/70 flex-row items-center justify-center border border-border/60"
            accessibilityRole="button"
          >
            <Text className="font-bold text-base text-ink">
              {t('common.close', 'Fermer')}
            </Text>
          </PressableScale>
        </View>
        </ScrollView>
      </View>
    </BottomSheet>
  );
};
