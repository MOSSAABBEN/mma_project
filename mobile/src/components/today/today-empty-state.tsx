import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  Modal,
} from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import {
  CalendarDays,
  PlusCircle,
  RefreshCw,
  BookOpen,
  Clock,
  MapPin,
  Building,
  Moon,
  X,
  Check,
} from 'lucide-react-native';
import { Session } from '@/types/timetable';
import { cn } from '@/lib/utils';

export interface TodayEmptyStateProps {
  onViewWeek: () => void;
  onRefresh?: () => void;
  onPressNextSession?: (session: Session) => void;
  sessions?: Session[];
  onAddSession?: (session: Omit<Session, 'id' | 'timetable_id'>) => void;
}

export const TodayEmptyState: React.FC<TodayEmptyStateProps> = ({
  onViewWeek,
  onRefresh,
  onPressNextSession,
  sessions = [],
  onAddSession,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [catchupModalVisible, setCatchupModalVisible] = useState(false);
  const [moduleName, setModuleName] = useState('');
  const [room, setRoom] = useState('');
  const [startTime, setStartTime] = useState('13:00');
  const [endTime] = useState('14:30');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Find the next upcoming session in the timetable (e.g. Sunday or next day)
  const nextSession = sessions.length > 0 ? sessions[0] : null;

  const handleRefreshPress = () => {
    setIsRefreshing(true);
    onRefresh?.();
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleSaveCatchup = () => {
    if (!moduleName.trim()) return;

    if (onAddSession) {
      onAddSession({
        module: moduleName.trim().toUpperCase(),
        type: 'cours',
        room: room.trim() || 'Amphi C',
        teacher: 'Enseignant',
        start: startTime.trim() || '13:00',
        end: endTime.trim() || '14:30',
        day: 'sunday',
        group: 'ALL',
      });
    }

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setCatchupModalVisible(false);
      setModuleName('');
      setRoom('');
    }, 900);
  };

  return (
    <View className="flex-col items-center w-full pt-1 pb-4">
      {/* Central Tactile Medallion Illustration - Stitch Screen #14 */}
      <View className="relative w-36 h-36 rounded-full bg-[#F6ECE4] items-center justify-center mb-5 shadow-xs">
        {/* Decorative Aura */}
        <View className="absolute inset-2 rounded-full bg-[#EAE1D8]/60" />

        {/* Vector SVG: Open Notebook, Steaming Terracotta Mug & Sun Sparkles */}
        <Svg width={96} height={96} viewBox="0 0 96 96" fill="none">
          {/* Steam curves */}
          <Path
            d="M56 22C56 22 58 26 56 30"
            stroke="#CC4A0E"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity={0.4}
          />
          <Path
            d="M62 20C62 20 64 25 62 31"
            stroke="#CC4A0E"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity={0.6}
          />

          {/* Open Notebook / Sketchpad at Rest */}
          <Path
            d="M22 64C28 62 42 62 48 65C54 62 68 62 74 64V43C68 41 54 41 48 44C42 41 28 41 22 43V64Z"
            fill="#FFF8F3"
            stroke="#1F1B16"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <Path
            d="M48 44V65"
            stroke="#1F1B16"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <Path
            d="M28 49H42"
            stroke="#1F1B16"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity={0.35}
          />
          <Path
            d="M28 55H38"
            stroke="#1F1B16"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity={0.35}
          />
          <Path
            d="M54 49H68"
            stroke="#1F1B16"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity={0.35}
          />

          {/* Resting Terracotta Mug */}
          <Path
            d="M54 36H66C67.1 36 68 36.9 68 38V44C68 47.3 65.3 50 62 50H58C54.7 50 52 47.3 52 44V38C52 36.9 52.9 36 54 36Z"
            fill="#CC4A0E"
          />
          <Path
            d="M68 40H70C71.1 40 72 40.9 72 42C72 43.1 71.1 44 70 44H68"
            stroke="#CC4A0E"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Peaceful Sun Ray Sparkle Accent */}
          <Circle cx={28} cy={28} r={3} fill="#FD761A" />
          <Line x1={28} y1={21} x2={28} y2={23} stroke="#FD761A" strokeWidth="2" strokeLinecap="round" />
          <Line x1={28} y1={33} x2={28} y2={35} stroke="#FD761A" strokeWidth="2" strokeLinecap="round" />
          <Line x1={21} y1={28} x2={23} y2={28} stroke="#FD761A" strokeWidth="2" strokeLinecap="round" />
          <Line x1={33} y1={28} x2={35} y2={28} stroke="#FD761A" strokeWidth="2" strokeLinecap="round" />
        </Svg>

        {/* Floating Moon Badge */}
        <View className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#006861] items-center justify-center shadow-xs">
          <Moon size={16} color="#FFFFFF" />
        </View>
      </View>

      {/* Affirming Scholarly Messaging - Stitch Screen #14 */}
      <Text className="text-xl font-extrabold text-ink text-center mb-1.5">
        {"Aucune séance aujourd'hui"}
      </Text>
      <Text className="text-xs text-ink-soft text-center max-w-[300px] leading-5 mb-5 px-3">
        {"Profite de ta journée de libre ou prends sereinement de l'avance sur tes révisions d'atelier."}
      </Text>

      {/* Reassuring Next Session Preview Card - Stitch Screen #14 */}
      {nextSession && (
        <Pressable
          onPress={() => onPressNextSession?.(nextSession)}
          className="w-full bg-white rounded-2xl p-4 border border-border/80 shadow-xs mb-3.5 active:bg-muted/40"
        >
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center gap-1.5">
              <View className="w-2 h-2 rounded-full bg-[#006861]" />
              <Text className="text-[10px] font-bold text-ink-soft uppercase tracking-wider">
                Prochain cours prévu
              </Text>
            </View>

            <View className="px-2 py-0.5 rounded-full bg-surface-container border border-border/60">
              <Text className="text-[10px] font-bold text-ink">
                Dimanche
              </Text>
            </View>
          </View>

          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-base font-extrabold text-ink truncate">
                {nextSession.module} · {nextSession.teacher}
              </Text>
              <View className="flex-row items-center gap-2 mt-1">
                <View className="flex-row items-center gap-1">
                  <Clock size={12} color="#CC4A0E" />
                  <Text className="text-xs font-semibold text-primary">
                    {nextSession.start} — {nextSession.end}
                  </Text>
                </View>
                <Text className="text-xs text-border">•</Text>
                <View className="flex-row items-center gap-1">
                  <MapPin size={12} color="#006861" />
                  <Text className="text-xs text-ink-soft">
                    {nextSession.room}
                  </Text>
                </View>
              </View>
            </View>

            <View className="w-10 h-10 rounded-xl bg-surface-container items-center justify-center">
              <Building size={20} color="#CC4A0E" />
            </View>
          </View>
        </Pressable>
      )}

      {/* Campus Library Study Insight Card - Stitch Screen #14 */}
      <View className="w-full bg-white rounded-2xl p-3.5 border border-border/80 shadow-xs mb-5 flex-row items-center gap-3">
        <View className="w-11 h-11 rounded-xl bg-primary-soft items-center justify-center shrink-0">
          <BookOpen size={20} color="#CC4A0E" />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-1 mb-0.5">
            <Text className="text-xs font-bold text-primary">
              Conseil Étude
            </Text>
          </View>
          <Text className="text-xs text-ink-soft leading-4">
            {"La bibliothèque centrale est ouverte jusqu'à 17h30 pour travailler en groupe ou au calme."}
          </Text>
        </View>
      </View>

      {/* Interactive Action Controls - Stitch Screen #14 */}
      <View className="w-full flex-col gap-2.5">
        {/* 1. Primary Full-Width Pill: Voir la semaine */}
        <Pressable
          onPress={onViewWeek}
          className="w-full h-13 py-3.5 rounded-full bg-primary flex-row items-center justify-center gap-2 active:opacity-90 shadow-md min-h-[48px]"
        >
          <CalendarDays size={18} color="#FFFFFF" />
          <Text className="text-sm font-bold text-white">
            {"Voir l'emploi du temps de la semaine"}
          </Text>
        </Pressable>

        {/* 2. Secondary Link Row: Rattrapage • Actualiser */}
        <View className="flex-row items-center justify-center gap-3 pt-1">
          <Pressable
            onPress={() => setCatchupModalVisible(true)}
            className="flex-row items-center gap-1.5 py-1.5 px-3 active:opacity-60"
          >
            <PlusCircle size={15} color="#CC4A0E" />
            <Text className="text-xs font-bold text-ink">
              Ajouter un rattrapage
            </Text>
          </Pressable>

          <Text className="text-xs text-border">•</Text>

          <Pressable
            onPress={handleRefreshPress}
            className="flex-row items-center gap-1.5 py-1.5 px-3 active:opacity-60"
          >
            <RefreshCw
              size={14}
              color="#6B6258"
              className={cn(isRefreshing && 'animate-spin')}
            />
            <Text className="text-xs font-semibold text-ink-soft">
              Actualiser
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Modal: Séance de rattrapage (Stitch Screen #14) */}
      <Modal
        visible={catchupModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCatchupModalVisible(false)}
      >
        <View className="flex-1 bg-ink/60 justify-end">
          <Pressable className="flex-1" onPress={() => setCatchupModalVisible(false)} />

          <View className="bg-surface rounded-t-3xl pt-3 pb-8 px-5 border-t border-border shadow-2xl">
            <View className="items-center mb-2">
              <View className="w-12 h-1.5 rounded-full bg-border" />
            </View>

            <View className="flex-row items-center justify-between pb-3 border-b border-border/50">
              <Text className="text-base font-extrabold text-ink">
                Séance de rattrapage
              </Text>
              <Pressable
                onPress={() => setCatchupModalVisible(false)}
                className="w-8 h-8 rounded-full bg-muted items-center justify-center"
              >
                <X size={16} color="#6B6258" />
              </Pressable>
            </View>

            <Text className="text-xs text-ink-soft mt-3 mb-4 leading-4">
              Renseigne une séance exceptionnelle programmée par ton délégué ou ton enseignant.
            </Text>

            <View className="gap-3 mb-5">
              <TextInput
                value={moduleName}
                onChangeText={setModuleName}
                placeholder="Intitulé du module (ex: ARCHI 2)"
                placeholderTextColor="#6B6258"
                className="w-full h-12 px-4 rounded-xl bg-white border border-border text-sm font-semibold text-ink"
              />

              <View className="flex-row gap-2.5">
                <TextInput
                  value={room}
                  onChangeText={setRoom}
                  placeholder="Salle / Amphi (ex: S21)"
                  placeholderTextColor="#6B6258"
                  className="flex-1 h-12 px-4 rounded-xl bg-white border border-border text-sm font-semibold text-ink"
                />
                <TextInput
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="Heure (ex: 13:00)"
                  placeholderTextColor="#6B6258"
                  className="w-32 h-12 px-4 rounded-xl bg-white border border-border text-sm font-semibold text-ink"
                />
              </View>
            </View>

            <Pressable
              onPress={handleSaveCatchup}
              disabled={!moduleName.trim() || savedSuccess}
              className={cn(
                'w-full py-4 rounded-full items-center justify-center flex-row min-h-[50px] shadow-sm',
                savedSuccess
                  ? 'bg-success'
                  : moduleName.trim()
                  ? 'bg-primary active:opacity-90'
                  : 'bg-border opacity-60'
              )}
            >
              {savedSuccess ? (
                <>
                  <Check size={18} color="#FFFFFF" strokeWidth={2.5} />
                  <Text className="text-sm font-bold text-white ms-1.5">
                    Séance enregistrée !
                  </Text>
                </>
              ) : (
                <Text className="text-sm font-bold text-white">
                  Enregistrer la séance
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};
