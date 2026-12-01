import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  UserX,
  Plus,
  Minus,
  Search,
  X,
  RotateCcw,
  BookOpen,
  Sparkles,
} from 'lucide-react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { useTimetableStore } from '@/store/timetable-store';

interface AbsenceManagerModalProps {
  visible: boolean;
  onClose: () => void;
}

// Accent-insensitive normalization for fuzzy search (e.g. "algebre" matches "Algèbre")
const normalizeText = (text: string) => {
  if (!text) return '';
  let str = text.toLowerCase().trim();
  try {
    str = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  } catch {}
  return str
    .replace(/[éèêë]/g, 'e')
    .replace(/[àâä]/g, 'a')
    .replace(/[îï]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/[ùûü]/g, 'u')
    .replace(/[ç]/g, 'c');
};

export const AbsenceManagerModal: React.FC<AbsenceManagerModalProps> = ({
  visible,
  onClose,
}) => {
  const { t } = useTranslation();
  const {
    sessions,
    absences,
    incrementAbsence,
    decrementAbsence,
    resetModuleAbsences,
  } = useTimetableStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'has_absence'>('all');

  // Extract all modules from timetable sessions + custom modules in store
  const moduleList = useMemo(() => {
    const map = new Map<string, boolean>();

    // From current sessions (include all modules: cours, td, tp)
    for (const s of sessions) {
      const name = s.module?.trim();
      if (name) map.set(name, true);
    }

    // Also include any modules that already have tracked absences in store
    for (const key of Object.keys(absences)) {
      const name = key.trim();
      if (name) map.set(name, true);
    }

    return Array.from(map.keys())
      .map((name) => ({
        name,
        // Always allow tracking both TD and TP independently for every module
        hasTd: true,
        hasTp: true,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [sessions, absences]);

  // Count modules that have at least one absence
  const modulesWithAbsenceCount = useMemo(() => {
    return moduleList.filter((m) => {
      const mod = absences[m.name.trim()];
      if (!mod) return false;
      const tdTotal = (mod.td?.unjustified || 0) + (mod.td?.justified || 0);
      const tpTotal = (mod.tp?.unjustified || 0) + (mod.tp?.justified || 0);
      return tdTotal > 0 || tpTotal > 0;
    }).length;
  }, [moduleList, absences]);

  // Filter modules by search and active filter
  const filteredModules = useMemo(() => {
    let result = moduleList;

    // Filter by absence status if tab selected
    if (filterType === 'has_absence') {
      result = result.filter((m) => {
        const mod = absences[m.name.trim()];
        if (!mod) return false;
        const tdTotal = (mod.td?.unjustified || 0) + (mod.td?.justified || 0);
        const tpTotal = (mod.tp?.unjustified || 0) + (mod.tp?.justified || 0);
        return tdTotal > 0 || tpTotal > 0;
      });
    }

    // Filter by text search query (accent-insensitive + direct lowercase)
    if (searchQuery.trim()) {
      const rawQ = searchQuery.trim().toLowerCase();
      const normQ = normalizeText(searchQuery.trim());
      result = result.filter((m) => {
        const rawName = m.name.toLowerCase();
        const normName = normalizeText(m.name);
        return (
          rawName.includes(rawQ) ||
          normName.includes(normQ) ||
          normName.startsWith(normQ)
        );
      });
    }

    return result;
  }, [moduleList, searchQuery, filterType, absences]);

  // Calculate overall absences count
  const totalAllAbsences = useMemo(() => {
    let total = 0;
    for (const mod of Object.values(absences)) {
      if (mod.td) total += (mod.td.unjustified || 0) + (mod.td.justified || 0);
      if (mod.tp) total += (mod.tp.unjustified || 0) + (mod.tp.justified || 0);
    }
    return total;
  }, [absences]);

  // Handler to add a custom searched module on-the-fly
  const handleAddSearchedModule = () => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    incrementAbsence(trimmed, 'td', false);
    decrementAbsence(trimmed, 'td', false);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} className="h-[88%] max-h-[88%]">
      <View className="flex-1 flex-col pt-1">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-primary-soft items-center justify-center me-3">
              <UserX size={20} color="#CC4A0E" strokeWidth={2.2} />
            </View>
            <View className="flex-col">
              <Text className="text-xl font-bold text-ink">
                {t('absences.title')}
              </Text>
              <Text className="text-xs text-ink-soft">
                {t('absences.subtitle')}
              </Text>
            </View>
          </View>
        </View>

        {/* Total Summary Banner */}
        <View className="flex-row items-center justify-between bg-muted/60 border border-border/70 rounded-2xl p-3 mb-2.5">
          <View className="flex-row items-center">
            {totalAllAbsences === 0 ? (
              <Sparkles size={17} color="#059669" />
            ) : (
              <UserX size={17} color="#D97706" />
            )}
            <Text className="text-xs font-semibold text-ink ms-2">
              {totalAllAbsences === 0
                ? t('absences.perfectAttendance')
                : t('absences.totalSemester', { count: totalAllAbsences })}
            </Text>
          </View>

          <View className="bg-surface px-2.5 py-0.5 rounded-full border border-border/60">
            <Text className="text-xs font-black text-primary tabular-nums">
              {totalAllAbsences}
            </Text>
          </View>
        </View>

        {/* Always-Visible Search Bar with Instant Clear */}
        <View className="flex-row items-center bg-muted/70 rounded-xl px-3 py-2 border border-border/60 mb-2">
          <Search size={16} color="#6B6258" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('absences.searchPlaceholder', 'Rechercher un module (ex: Algo, Analyse)...')}
            placeholderTextColor="#8C827A"
            className="flex-1 ms-2 text-sm text-ink font-medium py-0"
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              className="w-6 h-6 rounded-full bg-border/80 items-center justify-center active:bg-border"
              accessibilityRole="button"
              accessibilityLabel="Effacer la recherche"
            >
              <X size={13} color="#1F1B16" />
            </Pressable>
          )}
        </View>

        {/* Quick Filter Chips (All vs With Absences) */}
        <View className="flex-row items-center space-x-2 gap-2 mb-2.5">
          <Pressable
            onPress={() => setFilterType('all')}
            className={`px-3 py-1 rounded-full border ${
              filterType === 'all'
                ? 'bg-primary border-primary'
                : 'bg-surface border-border/70 active:bg-muted'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                filterType === 'all' ? 'text-white' : 'text-ink-soft'
              }`}
            >
              {t('absences.filterAll')} ({moduleList.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setFilterType('has_absence')}
            className={`px-3 py-1 rounded-full border ${
              filterType === 'has_absence'
                ? 'bg-primary border-primary'
                : 'bg-surface border-border/70 active:bg-muted'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                filterType === 'has_absence' ? 'text-white' : 'text-ink-soft'
              }`}
            >
              {t('absences.filterHasAbsence')} ({modulesWithAbsenceCount})
            </Text>
          </Pressable>
        </View>

        {/* Modules List ScrollView with Guaranteed Height */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {filteredModules.length === 0 ? (
            <View className="items-center justify-center py-8 px-4 bg-muted/30 rounded-2xl border border-dashed border-border/80 my-2">
              <BookOpen size={32} color="#8C827A" strokeWidth={1.5} />
              <Text className="text-sm font-semibold text-ink text-center mt-2.5">
                {t('absences.noModulesFound')}
              </Text>

              {searchQuery.trim().length > 0 && (
                <Pressable
                  onPress={handleAddSearchedModule}
                  className="mt-3.5 px-4 py-2.5 rounded-xl bg-primary flex-row items-center active:opacity-90 shadow-sm"
                >
                  <Plus size={16} color="#FFFFFF" strokeWidth={2.5} />
                  <Text className="text-xs font-bold text-white ms-1.5">
                    {`Ajouter le module "${searchQuery.trim()}"`}
                  </Text>
                </Pressable>
              )}
            </View>
          ) : (
            filteredModules.map((item) => {
              const key = item.name.trim();
              const modAbs = absences[key] || {
                moduleName: key,
                td: { unjustified: 0, justified: 0 },
                tp: { unjustified: 0, justified: 0 },
              };

              const tdUnjustified = modAbs.td?.unjustified || 0;
              const tdJustified = modAbs.td?.justified || 0;
              const tdTotal = tdUnjustified + tdJustified;

              const tpUnjustified = modAbs.tp?.unjustified || 0;
              const tpJustified = modAbs.tp?.justified || 0;
              const tpTotal = tpUnjustified + tpJustified;

              return (
                <View
                  key={key}
                  className="bg-surface border border-border/80 rounded-2xl p-4 mb-3 shadow-xs"
                >
                  {/* Module Title Row */}
                  <View className="flex-row items-center justify-between mb-3 pb-2 border-b border-border/40">
                    <Text className="text-base font-bold text-ink flex-1 me-2" numberOfLines={2}>
                      {item.name}
                    </Text>

                    {(tdTotal > 0 || tpTotal > 0) && (
                      <Pressable
                        onPress={() => resetModuleAbsences(key)}
                        className="p-1.5 rounded-lg active:bg-muted"
                        accessibilityRole="button"
                        accessibilityLabel="Réinitialiser"
                      >
                        <RotateCcw size={14} color="#8C827A" />
                      </Pressable>
                    )}
                  </View>

                  {/* Section 1: TD Counter */}
                  <View className="bg-muted/40 rounded-xl p-3 mb-2.5 border border-border/50">
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-row items-center">
                        <View className="w-2.5 h-2.5 rounded-full bg-violet-600 me-2" />
                        <Text className="text-xs font-bold text-violet-900">
                          {t('absences.tdTitle')}
                        </Text>
                      </View>
                      <Text className="text-xs font-semibold text-ink-soft tabular-nums">
                        {tdTotal === 0
                          ? t('absences.perfectAttendance')
                          : `${tdTotal} abs (${tdUnjustified} NJ • ${tdJustified} J)`}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between">
                      {/* Stepper for Non-Justified */}
                      <View className="flex-row items-center space-x-2 gap-2">
                        <Pressable
                          onPress={() => decrementAbsence(key, 'td', false)}
                          disabled={tdUnjustified <= 0}
                          className={`w-8 h-8 rounded-full items-center justify-center border ${
                            tdUnjustified <= 0
                              ? 'bg-muted/30 border-border/30 opacity-30'
                              : 'bg-surface border-border active:bg-muted'
                          }`}
                        >
                          <Minus size={15} color="#1F1B16" strokeWidth={2.5} />
                        </Pressable>

                        <Text className="text-lg font-black text-ink min-w-[24px] text-center tabular-nums">
                          {tdUnjustified}
                        </Text>

                        <Pressable
                          onPress={() => incrementAbsence(key, 'td', false)}
                          className="w-8 h-8 rounded-full bg-primary items-center justify-center active:opacity-90 shadow-sm"
                        >
                          <Plus size={15} color="#FFFFFF" strokeWidth={2.5} />
                        </Pressable>
                      </View>

                      {/* Justified Absence Action */}
                      <View className="flex-row items-center space-x-1 gap-1">
                        {tdJustified > 0 && (
                          <Pressable
                            onPress={() => decrementAbsence(key, 'td', true)}
                            className="px-2 py-1 rounded-md bg-muted/80 border border-border/60"
                          >
                            <Text className="text-[11px] font-semibold text-ink-soft">-1 J</Text>
                          </Pressable>
                        )}
                        <Pressable
                          onPress={() => incrementAbsence(key, 'td', true)}
                          className="px-2 py-1 rounded-md bg-primary-soft border border-primary/20"
                        >
                          <Text className="text-[11px] font-bold text-primary">+1 J</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>

                  {/* Section 2: TP Counter */}
                  <View className="bg-muted/40 rounded-xl p-3 border border-border/50">
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-row items-center">
                        <View className="w-2.5 h-2.5 rounded-full bg-orange-600 me-2" />
                        <Text className="text-xs font-bold text-orange-900">
                          {t('absences.tpTitle')}
                        </Text>
                      </View>
                      <Text className="text-xs font-semibold text-ink-soft tabular-nums">
                        {tpTotal === 0
                          ? t('absences.perfectAttendance')
                          : `${tpTotal} abs (${tpUnjustified} NJ • ${tpJustified} J)`}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between">
                      {/* Stepper for Non-Justified */}
                      <View className="flex-row items-center space-x-2 gap-2">
                        <Pressable
                          onPress={() => decrementAbsence(key, 'tp', false)}
                          disabled={tpUnjustified <= 0}
                          className={`w-8 h-8 rounded-full items-center justify-center border ${
                            tpUnjustified <= 0
                              ? 'bg-muted/30 border-border/30 opacity-30'
                              : 'bg-surface border-border active:bg-muted'
                          }`}
                        >
                          <Minus size={15} color="#1F1B16" strokeWidth={2.5} />
                        </Pressable>

                        <Text className="text-lg font-black text-ink min-w-[24px] text-center tabular-nums">
                          {tpUnjustified}
                        </Text>

                        <Pressable
                          onPress={() => incrementAbsence(key, 'tp', false)}
                          className="w-8 h-8 rounded-full bg-primary items-center justify-center active:opacity-90 shadow-sm"
                        >
                          <Plus size={15} color="#FFFFFF" strokeWidth={2.5} />
                        </Pressable>
                      </View>

                      {/* Justified Absence Action */}
                      <View className="flex-row items-center space-x-1 gap-1">
                        {tpJustified > 0 && (
                          <Pressable
                            onPress={() => decrementAbsence(key, 'tp', true)}
                            className="px-2 py-1 rounded-md bg-muted/80 border border-border/60"
                          >
                            <Text className="text-[11px] font-semibold text-ink-soft">-1 J</Text>
                          </Pressable>
                        )}
                        <Pressable
                          onPress={() => incrementAbsence(key, 'tp', true)}
                          className="px-2 py-1 rounded-md bg-primary-soft border border-primary/20"
                        >
                          <Text className="text-[11px] font-bold text-primary">+1 J</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      </View>
    </BottomSheet>
  );
};
