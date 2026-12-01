import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Plus, Minus, CheckCircle2, UserX, FileText } from 'lucide-react-native';
import { useTimetableStore } from '@/store/timetable-store';
import { SessionType } from '@/types/timetable';

interface SessionAbsenceCardProps {
  moduleName: string;
  type: SessionType;
}

export const SessionAbsenceCard: React.FC<SessionAbsenceCardProps> = ({ moduleName, type }) => {
  const { t } = useTranslation();
  const { absences, incrementAbsence, decrementAbsence } = useTimetableStore();

  if (type !== 'td' && type !== 'tp') return null;

  const key = moduleName.trim();
  const counter = absences[key]?.[type] || { unjustified: 0, justified: 0 };
  const unjustified = counter.unjustified || 0;
  const justified = counter.justified || 0;
  const total = unjustified + justified;

  const typeLabel = type === 'td' ? t('absences.tdTitle') : t('absences.tpTitle');
  const typeColorHex = type === 'td' ? '#6D28D9' : '#C2410C';

  return (
    <View className="w-full bg-surface border border-border/70 rounded-2xl p-4 mb-4 shadow-sm">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <View
            className="w-7 h-7 rounded-lg items-center justify-center me-2.5"
            style={{ backgroundColor: `${typeColorHex}15` }}
          >
            <UserX size={15} color={typeColorHex} strokeWidth={2.2} />
          </View>
          <Text className="text-sm font-bold text-ink">
            {typeLabel}
          </Text>
        </View>

        {total === 0 ? (
          <View className="flex-row items-center bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            <CheckCircle2 size={13} color="#059669" />
            <Text className="text-xs font-semibold text-emerald-700 ms-1">
              {t('absences.perfectAttendance')}
            </Text>
          </View>
        ) : (
          <View className="flex-row items-center bg-amber-500/15 px-2.5 py-1 rounded-full border border-amber-500/30">
            <Text className="text-xs font-bold text-amber-800 tabular-nums">
              {t('absences.absencesCount', { count: total })}
            </Text>
          </View>
        )}
      </View>

      {/* Main Counter Stepper */}
      <View className="flex-row items-center justify-between bg-muted/50 rounded-xl p-3 mb-3 border border-border/50">
        <View className="flex-col">
          <Text className="text-xs font-medium text-ink-soft mb-0.5">
            {t('absences.unjustified')}
          </Text>
          <Text className="text-2xl font-black text-ink tabular-nums">
            {unjustified}
          </Text>
        </View>

        <View className="flex-row items-center space-x-2 gap-2">
          {/* Decrement Button */}
          <Pressable
            onPress={() => decrementAbsence(key, type, false)}
            disabled={unjustified <= 0}
            className={`w-10 h-10 rounded-full items-center justify-center border ${
              unjustified <= 0
                ? 'bg-muted/40 border-border/40 opacity-40'
                : 'bg-surface border-border active:bg-muted'
            }`}
            accessibilityRole="button"
            accessibilityLabel="Diminuer"
          >
            <Minus size={18} color="#1F1B16" strokeWidth={2.5} />
          </Pressable>

          {/* Increment Button */}
          <Pressable
            onPress={() => incrementAbsence(key, type, false)}
            className="w-10 h-10 rounded-full bg-primary items-center justify-center active:opacity-90 shadow-sm"
            accessibilityRole="button"
            accessibilityLabel="Ajouter"
          >
            <Plus size={18} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>
        </View>
      </View>

      {/* Justified Absence Quick Stepper */}
      <View className="flex-row items-center justify-between pt-1 border-t border-border/40">
        <View className="flex-row items-center">
          <FileText size={14} color="#6B6258" />
          <Text className="text-xs font-medium text-ink-soft ms-1.5">
            {t('absences.justified')} :
          </Text>
          <Text className="text-xs font-bold text-ink ms-1 tabular-nums">
            {justified}
          </Text>
        </View>

        <View className="flex-row items-center space-x-1.5 gap-1.5">
          {justified > 0 && (
            <Pressable
              onPress={() => decrementAbsence(key, type, true)}
              className="px-2.5 py-1 rounded-md bg-muted/80 border border-border/60 active:bg-muted"
            >
              <Text className="text-xs font-semibold text-ink-soft">-1 J</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => incrementAbsence(key, type, true)}
            className="px-2.5 py-1 rounded-md bg-primary-soft border border-primary/20 active:opacity-80"
          >
            <Text className="text-xs font-bold text-primary">+1 J</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};
