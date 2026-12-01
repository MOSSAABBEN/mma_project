import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  X,
  Check,
  Calendar,
  BookOpen,
  Clock,
  DoorOpen,
  GraduationCap,
  Repeat,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Save,
  ArrowLeft,
} from 'lucide-react-native';
import { Session, SessionType, SessionGroup, DayOfWeek } from '@/types/timetable';
import { useTimetableStore } from '@/store/timetable-store';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MotionScale } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface EditSessionModalProps {
  visible: boolean;
  session: Session | null;
  onClose: () => void;
  onSaved?: (updatedSession: Session) => void;
  onDeleted?: (deletedSessionId: string) => void;
}

export const EditSessionModal: React.FC<EditSessionModalProps> = ({
  visible,
  session,
  onClose,
  onSaved,
  onDeleted,
}) => {
  const { t } = useTranslation();
  const { updateSession, deleteSession, sessions } = useTimetableStore();

  const [type, setType] = useState<SessionType>('tp');
  const [module, setModule] = useState('');
  const [day, setDay] = useState<DayOfWeek>('sunday');
  const [start, setStart] = useState('09:40');
  const [end, setEnd] = useState('11:10');
  const [room, setRoom] = useState('');
  const [teacher, setTeacher] = useState('');
  const [group, setGroup] = useState<SessionGroup>('G1');
  const [weekFrequency, setWeekFrequency] = useState<'all' | 'A' | 'B'>('all');
  const [prevSessionId, setPrevSessionId] = useState<string | null>(null);

  // Sync state during render when a different session is opened
  if (session && session.id !== prevSessionId) {
    setPrevSessionId(session.id);
    setType(session.type || 'cours');
    setModule(session.module || '');
    setDay(session.day || 'sunday');
    setStart(session.start || '08:00');
    setEnd(session.end || '09:30');
    setRoom(session.room || '');
    setTeacher(session.teacher || '');
    setGroup(session.group || 'G1');
    setWeekFrequency('all');
  }

  const availableGroups = React.useMemo(() => {
    const set = new Set<string>();
    sessions.forEach((s) => {
      if (s.group && s.group.trim() !== '' && s.group !== 'ALL') {
        set.add(s.group.trim());
      }
    });
    if (session?.group && session.group !== 'ALL') {
      set.add(session.group);
    }
    const list = Array.from(set);
    list.sort();
    return [...list, 'ALL'];
  }, [sessions, session]);

  if (!session) return null;

  // Calculate dynamic session duration
  const calculateDuration = (startTime: string, endTime: string) => {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    if (isNaN(sh) || isNaN(sm) || isNaN(eh) || isNaN(em)) return '1h30';
    const diffMinutes = eh * 60 + em - (sh * 60 + sm);
    if (diffMinutes <= 0) return '1h30';
    const h = Math.floor(diffMinutes / 60);
    const m = diffMinutes % 60;
    if (m === 0) return `${h}h`;
    if (h === 0) return `${m}min`;
    return `${h}h${m.toString().padStart(2, '0')}`;
  };

  const durationStr = calculateDuration(start, end);

  // Check for time overlap conflicts with other sessions
  const checkConflict = () => {
    const [cStartH, cStartM] = start.split(':').map(Number);
    const [cEndH, cEndM] = end.split(':').map(Number);
    const cStartTotal = cStartH * 60 + cStartM;
    const cEndTotal = cEndH * 60 + cEndM;

    const conflict = sessions.find((s) => {
      if (s.id === session.id) return false;
      if (s.day !== day) return false;
      if (s.group !== 'ALL' && group !== 'ALL' && s.group !== group) return false;

      const [sH, sM] = s.start.split(':').map(Number);
      const [eH, eM] = s.end.split(':').map(Number);
      const sTotal = sH * 60 + sM;
      const eTotal = eH * 60 + eM;

      return Math.max(cStartTotal, sTotal) < Math.min(cEndTotal, eTotal);
    });

    return conflict;
  };

  const conflictSession = checkConflict();

  const handleSave = () => {
    if (!module.trim()) {
      Alert.alert(t('common.appName', 'EmploiDz'), 'Veuillez renseigner le nom du module.');
      return;
    }

    const updatedSession: Session = {
      ...session,
      module: module.trim(),
      type,
      day,
      start: start.trim(),
      end: end.trim(),
      room: room.trim() || null,
      teacher: teacher.trim() || null,
      group,
    };

    updateSession(updatedSession);
    onSaved?.(updatedSession);
    onClose();
  };

  const handleDelete = () => {
    Alert.alert(
      'Supprimer la séance',
      `Voulez-vous vraiment supprimer la séance de ${session.module} (${session.type.toUpperCase()}) de votre emploi du temps ?`,
      [
        { text: t('common.cancel', 'Annuler'), style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            deleteSession(session.id);
            onDeleted?.(session.id);
            onClose();
          },
        },
      ]
    );
  };

  const daysList: { id: DayOfWeek; label: string; dateNum: string }[] = [
    { id: 'sunday', label: 'Dim', dateNum: '16' },
    { id: 'monday', label: 'Lun', dateNum: '17' },
    { id: 'tuesday', label: 'Mar', dateNum: '18' },
    { id: 'wednesday', label: 'Mer', dateNum: '19' },
    { id: 'thursday', label: 'Jeu', dateNum: '20' },
  ];

  const quickModules = ['COMPIL2', 'GP', 'ASI', 'ARCHI2', 'RES2'];
  const commonSlots = [
    { start: '08:00', end: '09:30' },
    { start: '09:40', end: '11:10' },
    { start: '11:20', end: '12:50' },
    { start: '13:00', end: '14:30' },
    { start: '14:40', end: '16:10' },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-surface"
      >
        {/* Top Fixed Header with Back & Save Pill - Stitch Screen #1 */}
        <View className="px-5 pt-3 pb-3 bg-surface border-b border-border/60 flex-row items-center justify-between shadow-2xs">
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={onClose}
              className="w-9 h-9 rounded-full bg-muted/80 items-center justify-center active:bg-border"
              accessibilityRole="button"
              accessibilityLabel="Retour"
            >
              <ArrowLeft size={18} color="#1F1B16" />
            </Pressable>

            <View className="flex-col">
              <Text className="text-[10px] font-bold text-primary uppercase tracking-wider">
                {"Édition d'agenda"}
              </Text>
              <Text className="text-base font-extrabold text-ink truncate max-w-[190px]">
                {module || session.module} · {type.toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Quick Top Save Button - Stitch Screen #1 */}
          <Pressable
            onPress={handleSave}
            className="h-9 px-4 rounded-full bg-primary flex-row items-center gap-1.5 shadow-2xs active:opacity-90"
            accessibilityRole="button"
            accessibilityLabel="Enregistrer"
          >
            <Check size={16} color="#FFFFFF" strokeWidth={2.5} />
            <Text className="text-xs font-bold text-white">
              Enregistrer
            </Text>
          </Pressable>
        </View>

        <ScrollView
          className="flex-1 px-5"
          contentContainerStyle={{ paddingTop: 14, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Warm Academic Notification Banner - Stitch Screen #1 */}
          <View className="bg-surface-container-high rounded-2xl p-3.5 mb-5 border border-border/70 flex-row items-start gap-3">
            <View className="w-8 h-8 rounded-full bg-white items-center justify-center border border-border/50 text-primary shadow-2xs shrink-0 mt-0.5">
              <Calendar size={16} color="#CC4A0E" />
            </View>
            <View className="flex-1 min-w-0">
              <Text className="text-xs font-bold text-ink">
                Semestre S2 • Univ. Constantine 2 · NTIC
              </Text>
              <Text className="text-[11px] text-ink-soft truncate mt-0.5">
                Modifications synchronisées avec le groupe {group === 'ALL' ? 'Promotion' : group}
              </Text>
            </View>
          </View>

          {/* 1. Type d'enseignement (Chromatique académique rigoureuse) - Stitch Screen #1 */}
          <View className="mb-5">
            <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider mb-2 ms-0.5">
              {"Type d'enseignement"}
            </Text>
            <View className="grid grid-cols-3 flex-row gap-2.5 p-1 bg-surface-container rounded-2xl border border-border/60">
              {/* Cours */}
              <Pressable
                onPress={() => setType('cours')}
                className={cn(
                  'flex-1 py-2.5 px-2 rounded-xl flex-col items-center justify-center gap-1 transition-all',
                  type === 'cours'
                    ? 'bg-white shadow-xs border border-border/80'
                    : 'bg-transparent'
                )}
              >
                <View className="flex-row items-center gap-1.5">
                  <View className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" />
                  <Text
                    className={cn(
                      'text-xs font-bold',
                      type === 'cours' ? 'text-ink' : 'text-ink-soft'
                    )}
                  >
                    Cours
                  </Text>
                </View>
                <Text className="text-[10px] text-ink-soft">Amphi</Text>
              </Pressable>

              {/* TD */}
              <Pressable
                onPress={() => setType('td')}
                className={cn(
                  'flex-1 py-2.5 px-2 rounded-xl flex-col items-center justify-center gap-1 transition-all',
                  type === 'td'
                    ? 'bg-white shadow-xs border border-border/80'
                    : 'bg-transparent'
                )}
              >
                <View className="flex-row items-center gap-1.5">
                  <View className="w-2.5 h-2.5 rounded-full bg-[#6D28D9]" />
                  <Text
                    className={cn(
                      'text-xs font-bold',
                      type === 'td' ? 'text-ink' : 'text-ink-soft'
                    )}
                  >
                    TD
                  </Text>
                </View>
                <Text className="text-[10px] text-ink-soft">Salle TD</Text>
              </Pressable>

              {/* TP */}
              <Pressable
                onPress={() => setType('tp')}
                className={cn(
                  'flex-1 py-2.5 px-2 rounded-xl flex-col items-center justify-center gap-1 transition-all',
                  type === 'tp'
                    ? 'bg-white shadow-xs border border-primary/50'
                    : 'bg-transparent'
                )}
              >
                <View className="flex-row items-center gap-1.5">
                  <View className="w-2.5 h-2.5 rounded-full bg-primary" />
                  <Text
                    className={cn(
                      'text-xs font-bold',
                      type === 'tp' ? 'text-primary' : 'text-ink-soft'
                    )}
                  >
                    TP
                  </Text>
                </View>
                <Text className="text-[10px] text-primary font-medium">Labo / Salle</Text>
              </Pressable>
            </View>
          </View>

          {/* 2. Module / Intitulé - Stitch Screen #1 */}
          <View className="mb-5">
            <View className="flex-row items-center justify-between mb-1.5 ms-0.5">
              <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider">
                Module / Intitulé
              </Text>
              <Text className="text-[11px] font-bold text-primary">
                Obligatoire
              </Text>
            </View>

            <View className="relative flex-row items-center bg-white rounded-2xl border border-border/80 px-3.5 h-12 shadow-2xs">
              <BookOpen size={18} color="#6B6258" />
              <TextInput
                value={module}
                onChangeText={setModule}
                placeholder="Ex: COMPIL2, ARCHI, RES"
                placeholderTextColor="#A8A199"
                className="flex-1 ms-3 text-base font-bold text-ink"
                autoCapitalize="characters"
              />
              {module.length > 0 && (
                <Pressable onPress={() => setModule('')} className="p-1">
                  <X size={15} color="#A8A199" />
                </Pressable>
              )}
            </View>

            {/* Quick Module Chips from promo */}
            <View className="flex-row items-center gap-1.5 mt-2 ms-0.5">
              <Text className="text-[11px] font-semibold text-ink-soft">Promo :</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-1.5">
                {quickModules.map((qm) => (
                  <Pressable
                    key={qm}
                    onPress={() => setModule(qm)}
                    className={cn(
                      'px-2.5 py-1 rounded-full border text-xs font-bold transition-colors me-1',
                      module === qm
                        ? 'bg-primary-soft border-primary/40'
                        : 'bg-surface-container border-border/60 active:bg-muted'
                    )}
                  >
                    <Text
                      className={cn(
                        'text-[11px] font-bold',
                        module === qm ? 'text-primary' : 'text-ink-soft'
                      )}
                    >
                      {qm}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* 3. Jour de la semaine (Academic Weekly Strip) - Stitch Screen #1 */}
          <View className="mb-5">
            <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider mb-2 ms-0.5">
              Jour de la séance
            </Text>
            <View className="flex-row items-center justify-between gap-1.5 bg-surface-container p-1.5 rounded-2xl border border-border/60">
              {daysList.map((d) => {
                const isSelected = day === d.id;
                return (
                  <Pressable
                    key={d.id}
                    onPress={() => setDay(d.id)}
                    className={cn(
                      'flex-1 h-12 flex-col items-center justify-center rounded-xl transition-all',
                      isSelected
                        ? 'bg-primary shadow-xs'
                        : 'bg-transparent active:bg-surface-container-high'
                    )}
                  >
                    <Text
                      className={cn(
                        'text-[10px] font-medium',
                        isSelected ? 'text-[#FFDBCA]' : 'text-ink-soft'
                      )}
                    >
                      {d.label}
                    </Text>
                    <Text
                      className={cn(
                        'text-xs font-extrabold mt-0.5',
                        isSelected ? 'text-white' : 'text-ink'
                      )}
                    >
                      {d.dateNum}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 4. Horaires & Calculateur de durée - Stitch Screen #1 */}
          <View className="mb-5">
            <View className="flex-row items-center justify-between mb-2 ms-0.5">
              <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider">
                Horaires de séance
              </Text>
              <View className="flex-row items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFDBCA]">
                <Clock size={11} color="#341100" />
                <Text className="text-[11px] font-bold text-[#341100]">
                  Durée : {durationStr}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3">
              {/* Start Time */}
              <View className="flex-1 bg-white p-3 rounded-2xl border border-border/80 shadow-2xs">
                <Text className="text-[10px] font-bold text-ink-soft uppercase tracking-wider mb-1">
                  Début
                </Text>
                <View className="flex-row items-center justify-between">
                  <TextInput
                    value={start}
                    onChangeText={setStart}
                    placeholder="08:00"
                    placeholderTextColor="#A8A199"
                    className="flex-1 text-lg font-black text-ink tabular-nums"
                  />
                  <Clock size={16} color="#CC4A0E" />
                </View>
              </View>

              {/* End Time */}
              <View className="flex-1 bg-white p-3 rounded-2xl border border-border/80 shadow-2xs">
                <Text className="text-[10px] font-bold text-ink-soft uppercase tracking-wider mb-1">
                  Fin
                </Text>
                <View className="flex-row items-center justify-between">
                  <TextInput
                    value={end}
                    onChangeText={setEnd}
                    placeholder="09:30"
                    placeholderTextColor="#A8A199"
                    className="flex-1 text-lg font-black text-ink tabular-nums"
                  />
                  <Clock size={16} color="#6B6258" />
                </View>
              </View>
            </View>

            {/* Quick university time slots chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-1.5 mt-2 ms-0.5">
              {commonSlots.map((slot) => {
                const isSelected = start === slot.start && end === slot.end;
                return (
                  <Pressable
                    key={slot.start}
                    onPress={() => {
                      setStart(slot.start);
                      setEnd(slot.end);
                    }}
                    className={cn(
                      'px-2.5 py-1 rounded-full border text-xs font-bold transition-colors me-1',
                      isSelected
                        ? 'bg-primary-soft border-primary/40'
                        : 'bg-surface-container border-border/60 active:bg-muted'
                    )}
                  >
                    <Text
                      className={cn(
                        'text-[10px] font-bold tabular-nums',
                        isSelected ? 'text-primary' : 'text-ink-soft'
                      )}
                    >
                      {slot.start} — {slot.end}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* 5. Salle & 6. Enseignant - Stitch Screen #1 */}
          <View className="flex-col gap-4 mb-5">
            {/* Salle */}
            <View>
              <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider mb-1.5 ms-0.5">
                Salle / Laboratoire / Amphi
              </Text>
              <View className="flex-row items-center bg-white rounded-2xl border border-border/80 px-3.5 h-12 shadow-2xs">
                <DoorOpen size={18} color="#6B6258" />
                <TextInput
                  value={room}
                  onChangeText={setRoom}
                  placeholder="Ex: Salle 214, TP10, Amphi A"
                  placeholderTextColor="#A8A199"
                  className="flex-1 ms-3 text-sm font-bold text-ink"
                />
              </View>
            </View>

            {/* Enseignant */}
            <View>
              <View className="flex-row items-center justify-between mb-1.5 ms-0.5">
                <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider">
                  Enseignant(e)
                </Text>
                <Text className="text-[11px] font-semibold text-ink-soft">
                  Optionnel
                </Text>
              </View>
              <View className="flex-row items-center bg-white rounded-2xl border border-border/80 px-3.5 h-12 shadow-2xs">
                <GraduationCap size={18} color="#6B6258" />
                <TextInput
                  value={teacher}
                  onChangeText={setTeacher}
                  placeholder="Ex: Mme Benali, Dr. Meziani"
                  placeholderTextColor="#A8A199"
                  className="flex-1 ms-3 text-sm font-bold text-ink"
                />
              </View>
            </View>
          </View>

          {/* 7. Fréquence quinzaine & 8. Groupe ciblé - Stitch Screen #1 */}
          <View className="bg-white p-4 rounded-2xl border border-border/80 shadow-2xs mb-5">
            {/* Répétition quinzaine */}
            <View className="mb-3.5">
              <View className="flex-row items-center gap-1.5 mb-2">
                <Repeat size={14} color="#CC4A0E" />
                <Text className="text-xs font-bold text-ink">
                  Répétition quinzaine
                </Text>
              </View>

              <View className="flex-row gap-2">
                <Pressable
                  onPress={() => setWeekFrequency('all')}
                  className={cn(
                    'flex-1 py-2 px-1 rounded-xl items-center justify-center border transition-colors',
                    weekFrequency === 'all'
                      ? 'bg-surface-container-high border-border text-ink'
                      : 'bg-surface-container-low border-border/50'
                  )}
                >
                  <Text className="text-[11px] font-bold text-ink">
                    Chaque semaine
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setWeekFrequency('A')}
                  className={cn(
                    'flex-1 py-2 px-1 rounded-xl items-center justify-center border transition-colors',
                    weekFrequency === 'A'
                      ? 'bg-surface-container-high border-border text-ink'
                      : 'bg-surface-container-low border-border/50'
                  )}
                >
                  <Text className="text-[11px] font-medium text-ink-soft">
                    Semaine 1 (A)
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setWeekFrequency('B')}
                  className={cn(
                    'flex-1 py-2 px-1 rounded-xl items-center justify-center border transition-colors',
                    weekFrequency === 'B'
                      ? 'bg-surface-container-high border-border text-ink'
                      : 'bg-surface-container-low border-border/50'
                  )}
                >
                  <Text className="text-[11px] font-medium text-ink-soft">
                    Semaine 2 (B)
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Séparateur */}
            <View className="h-px bg-border/60 mb-3.5" />

            {/* Groupe ciblé */}
            <View className="flex-row items-center justify-between">
              <View className="flex-col flex-1 me-2 min-w-0">
                <Text className="text-xs font-bold text-ink">
                  Groupe ciblé
                </Text>
                <Text className="text-[11px] text-ink-soft truncate">
                  Appliquer au groupe sélectionné
                </Text>
              </View>

              <View className="flex-row flex-wrap bg-muted/80 p-0.5 rounded-full border border-border/60">
                {availableGroups.map((grp) => {
                  const isSelected = group === grp;
                  return (
                    <Pressable
                      key={grp}
                      onPress={() => setGroup(grp)}
                      className={cn(
                        'px-2.5 py-0.5 rounded-full transition-colors',
                        isSelected ? 'bg-primary shadow-2xs' : 'bg-transparent'
                      )}
                    >
                      <Text
                        className={cn(
                          'text-[11px] font-bold',
                          isSelected ? 'text-white' : 'text-ink-soft'
                        )}
                      >
                        {grp}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          {/* Conflict status indicator - Stitch Screen #1 */}
          {conflictSession ? (
            <View className="flex-row items-center gap-2 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200 mb-5">
              <AlertTriangle size={16} color="#D97706" />
              <Text className="text-xs text-amber-800 flex-1 leading-4">
                Attention : chevauchement détecté avec {conflictSession.module} ({conflictSession.start} — {conflictSession.end}).
              </Text>
            </View>
          ) : (
            <View className="flex-row items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200/60 mb-5">
              <CheckCircle2 size={15} color="#059669" />
              <Text className="text-xs text-emerald-800 flex-1 leading-4">
                {"Conflits d'horaires vérifiés : aucun chevauchement détecté."}
              </Text>
            </View>
          )}

          {/* Bottom Action Buttons: Enregistrer & Supprimer - Stitch Screen #1 */}
          <View className="flex-col gap-3">
            <PressableScale
              onPress={handleSave}
              scaleTo={MotionScale.button}
              haptic="success"
              className="w-full h-13 rounded-full bg-primary flex-row items-center justify-center gap-2 shadow-xs"
              accessibilityRole="button"
            >
              <Save size={18} color="#FFFFFF" />
              <Text className="text-base font-bold text-white">
                Enregistrer les modifications
              </Text>
            </PressableScale>

            <PressableScale
              onPress={handleDelete}
              scaleTo={MotionScale.button}
              haptic="error"
              className="w-full h-11 rounded-full bg-red-50 border border-red-200/80 flex-row items-center justify-center gap-2"
              accessibilityRole="button"
            >
              <Trash2 size={16} color="#DC2626" />
              <Text className="text-xs font-bold text-red-600">
                Supprimer cette séance
              </Text>
            </PressableScale>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};
