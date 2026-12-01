import React from 'react';
import { View, Text } from 'react-native';
import { UserX } from 'lucide-react-native';
import { useTimetableStore } from '@/store/timetable-store';
import { SessionType } from '@/types/timetable';

interface AbsenceBadgeProps {
  moduleName: string;
  type: SessionType;
}

export const AbsenceBadge: React.FC<AbsenceBadgeProps> = ({ moduleName, type }) => {
  const absences = useTimetableStore((s) => s.absences);

  if (type !== 'td' && type !== 'tp') return null;

  const modKey = moduleName.trim();
  const counter = absences[modKey]?.[type];

  if (!counter) return null;

  const total = (counter.unjustified || 0) + (counter.justified || 0);
  if (total === 0) return null;

  return (
    <View className="flex-row items-center bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full">
      <UserX size={11} color="#B45309" strokeWidth={2.2} />
      <Text className="text-[11px] font-bold text-amber-800 ms-1 tabular-nums">
        {total} abs
      </Text>
    </View>
  );
};
