import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  Alert,
  Modal,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import {
  Globe,
  Bell,
  Info,
  ChevronRight,
  Calendar,
  Check,
  RefreshCw,
  Sparkles,
  LogOut,
  QrCode,
  CalendarDays,
  UserCheck,
  GraduationCap,
  Users,
  CheckCircle2,
} from 'lucide-react-native';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MotionScale } from '@/lib/motion';
import { useAuth, useUser } from '@clerk/expo';
import { useTimetableStore } from '@/store/timetable-store';
import { exportTimetableToCalendar } from '@/lib/ics-exporter';
import { fetchUserTimetable } from '@/lib/api-client';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { SignInSheet } from '@/components/auth/sign-in-sheet';
import { OnboardingView } from '@/components/onboarding/onboarding-view';
import { JoinTimetableModal } from '@/components/join/join-timetable-modal';
import { AbsenceManagerModal } from '@/components/absence/absence-manager-modal';
import { RemindersModal } from '@/components/reminders/reminders-modal';
import { GroupPickerModal } from '@/components/group-picker-modal';
import { Button } from '@/components/ui/button';
import { APP_NAME } from '@/app/index';
import { cn } from '@/lib/utils';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { isSignedIn, signOut } = useAuth();
  const { user } = useUser();

  const {
    timetable,
    sessions,
    selectedGroup,
    setSelectedGroup,
    language,
    setLanguage,
    resetToMockData,
    clearUserTimetable,
    loadServerTimetable,
    absenceManagerVisible,
    setAbsenceManagerVisible,
    taskReminders,
    reminderModalVisible,
    setReminderModalVisible,
  } = useTimetableStore();

  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [onboardingModalVisible, setOnboardingModalVisible] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [selectedLangCandidate, setSelectedLangCandidate] = useState<'fr' | 'ar'>(language);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [groupPickerVisible, setGroupPickerVisible] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Dynamically extract groups from sessions
  const dynamicGroups = useMemo(() => {
    const set = new Set<string>();
    sessions.forEach((s) => {
      if (s.group && s.group.trim() !== '' && s.group !== 'ALL') {
        set.add(s.group.trim());
      }
    });
    const list = Array.from(set);
    list.sort();
    return [...list, 'ALL'];
  }, [sessions]);

  const handleExportCalendar = async () => {
    setIsExporting(true);
    try {
      await exportTimetableToCalendar(timetable.title, sessions, selectedGroup);
    } catch (err: any) {
      Alert.alert(t('common.appName', 'EmploiDz'), err.message || "Impossible d'exporter l'agenda.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleResetTimetable = () => {
    Alert.alert(
      t('settings.resetTimetable', 'Réinitialiser le planning'),
      t('settings.resetConfirm', 'Voulez-vous recharger le planning NTIC officiel ?'),
      [
        { text: t('common.cancel', 'Annuler'), style: 'cancel' },
        {
          text: t('common.confirm', 'Confirmer'),
          style: 'destructive',
          onPress: () => {
            resetToMockData();
            Alert.alert(t('common.appName', 'EmploiDz'), t('settings.resetSuccess', 'Planning réinitialisé !'));
          },
        },
      ]
    );
  };

  const handleOpenLanguageModal = () => {
    setSelectedLangCandidate(language);
    setLanguageModalVisible(true);
  };

  const handleApplyLanguage = async () => {
    if (selectedLangCandidate === language) {
      setLanguageModalVisible(false);
      return;
    }

    setLanguageModalVisible(false);

    try {
      await setLanguage(selectedLangCandidate);
    } catch (err: any) {
      console.error('Error applying language:', err);
      Alert.alert(t('common.appName', 'EmploiDz'), "Erreur lors du changement de langue.");
    }
  };

  // Auto-sync user's timetable from PostgreSQL when logged in
  useEffect(() => {
    if (isSignedIn && user?.id) {
      fetchUserTimetable(user.id)
        .then((res) => {
          if (res.success && res.timetable && res.sessions && res.sessions.length > 0) {
            loadServerTimetable(res.timetable, res.sessions);
          }
        })
        .catch((err) => {
          console.warn('Auto-sync user timetable failed:', err);
        });
    }
  }, [isSignedIn, user?.id, loadServerTimetable]);

  const studentName = isSignedIn
    ? (user?.fullName || user?.firstName || 'Étudiant NTIC')
    : 'Mode Invité (Non connecté)';

  const studentEmail = isSignedIn
    ? (user?.primaryEmailAddress?.emailAddress || 'Étudiant authentifié')
    : 'Connecte-toi pour sauvegarder ton planning';

  const studentInitials = isSignedIn
    ? (studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'ED')
    : 'ED';

  const handleSignOut = () => {
    const executeLogout = async () => {
      try {
        await signOut();
        clearUserTimetable();
      } catch (err: any) {
        console.error('Sign out error:', err);
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          window.alert(err?.message || 'Impossible de se déconnecter.');
        } else {
          Alert.alert('Erreur', err?.message || 'Impossible de se déconnecter.');
        }
      }
    };

    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined'
          ? window.confirm(
              `${t('auth.signOut', 'Déconnexion')}\n\n${t(
                'auth.signOutConfirm',
                'Voulez-vous vous déconnecter ? Vos données personnelles seront retirées de cet appareil.'
              )}`
            )
          : true;
      if (confirmed) {
        executeLogout();
      }
      return;
    }

    Alert.alert(
      t('auth.signOut', 'Déconnexion'),
      t('auth.signOutConfirm', 'Voulez-vous vous déconnecter ? Vos données personnelles seront retirées de cet appareil.'),
      [
        { text: t('common.cancel', 'Annuler'), style: 'cancel' },
        {
          text: t('auth.signOut', 'Déconnexion'),
          style: 'destructive',
          onPress: executeLogout,
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <StatusBar style="dark" />

      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 6 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Stitch Top Header: App Name + v1.2 + Status Pill */}
        <View className="pt-1 pb-4">
          <View className="flex-row items-center justify-between mb-1">
            <View className="flex-row items-center gap-2">
              <Text className="text-2xl font-black text-primary tracking-tight">
                {APP_NAME}
              </Text>
              <View className="bg-primary-soft px-2 py-0.5 rounded-full border border-primary/20">
                <Text className="text-[11px] font-bold text-primary">v1.2</Text>
              </View>
            </View>

            <View className="flex-row items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border/80 shadow-2xs">
              <View
                className={cn(
                  'w-2 h-2 rounded-full',
                  isSignedIn ? 'bg-emerald-500' : 'bg-amber-500'
                )}
              />
              <Text className="text-xs font-semibold text-ink-soft">
                {isSignedIn ? t('settings.onlineStatus', 'En ligne') : 'Mode Invité'}
              </Text>
            </View>
          </View>

          <Text className="text-xs text-ink-soft text-start">
            {t('settings.headerDesc', 'Préférences académiques et configuration du compte')}
          </Text>
        </View>

        {/* 2. Stitch Student Profile Card with University Affiliation */}
        <View className="bg-surface rounded-2xl border border-border/80 p-4 mb-5 shadow-2xs">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-13 h-13 rounded-full bg-[#FCECE5] border border-primary/20 items-center justify-center me-3 shrink-0">
                <Text className="text-base font-black text-primary">
                  {studentInitials}
                </Text>
              </View>

              <View className="flex-1 min-w-0">
                <View className="flex-row items-center gap-1.5">
                  <Text className="text-base font-bold text-ink truncate" numberOfLines={1}>
                    {studentName}
                  </Text>
                  {isSignedIn && (
                    <CheckCircle2 size={15} color="#0F766E" strokeWidth={2.5} />
                  )}
                </View>

                <Text className="text-xs font-medium text-ink-soft truncate mt-0.5" numberOfLines={1}>
                  {studentEmail}
                </Text>
              </View>
            </View>

            {isSignedIn ? (
              <PressableScale
                onPress={handleSignOut}
                scaleTo={MotionScale.button}
                haptic="selection"
                className="w-9 h-9 rounded-full bg-muted/70 items-center justify-center"
                accessibilityRole="button"
                accessibilityLabel={t('auth.signOut', 'Déconnexion')}
              >
                <LogOut size={16} color="#CC4A0E" />
              </PressableScale>
            ) : (
              <PressableScale
                onPress={() => setAuthModalVisible(true)}
                scaleTo={MotionScale.button}
                haptic="selection"
                className="px-3 py-1.5 rounded-full bg-primary-soft border border-primary/20"
              >
                <Text className="text-xs font-bold text-primary">
                  {t('auth.signIn', 'Connexion')}
                </Text>
              </PressableScale>
            )}
          </View>

          {/* Academic Affiliation Pill (Univ Constantine 2 • NTIC) */}
          <View className="mt-3 pt-3 border-t border-border/50 flex-row items-center gap-1.5">
            <GraduationCap size={14} color="#0F766E" />
            <Text className="text-[11px] font-semibold text-ink-soft truncate flex-1">
              Univ. Constantine 2 · NTIC · ING4 - GL
            </Text>
            <View className="bg-muted/70 px-2 py-0.5 rounded-md">
              <Text className="text-[10px] font-bold text-ink-soft">S2</Text>
            </View>
          </View>
        </View>

        {/* 3. Section: ACADÉMIQUE */}
        <View className="flex-row items-center justify-between mb-2 ms-1">
          <Text className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            {t('settings.academicSection', 'Académique')}
          </Text>
          <Text className="text-[11px] font-semibold text-ink-soft">
            Semestre 2
          </Text>
        </View>

        <View className="bg-surface rounded-2xl border border-border/80 overflow-hidden mb-5 shadow-2xs divide-y divide-border/50">
          {/* Mon groupe Row - Opens Stitch Screen #3 GroupPickerModal */}
          <PressableScale
            onPress={() => setGroupPickerVisible(true)}
            scaleTo={MotionScale.card}
            haptic="selection"
            className="flex-row items-center justify-between p-3.5"
            accessibilityRole="button"
            accessibilityLabel={t('settings.myGroup', 'Mon groupe')}
          >
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-muted/70 items-center justify-center me-3 border border-border/50">
                <Users size={17} color="#CC4A0E" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('settings.myGroup', 'Mon groupe')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  {selectedGroup === 'ALL'
                    ? 'Toute la promotion'
                    : `Groupe ${selectedGroup}`} · Génie Logiciel
                </Text>
              </View>
            </View>

            {/* Group Switcher Pills + Chevron */}
            <View className="flex-row items-center gap-1.5">
              <View className="flex-row flex-wrap bg-muted/80 p-0.5 rounded-full border border-border/60">
                {dynamicGroups.map((grp) => {
                  const isSelected = selectedGroup === grp;
                  return (
                    <PressableScale
                      key={grp}
                      onPress={(e) => {
                        e.stopPropagation();
                        setSelectedGroup(grp);
                      }}
                      scaleTo={MotionScale.chip}
                      haptic="selection"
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
                    </PressableScale>
                  );
                })}
              </View>
              <ChevronRight size={16} color="#A8A199" />
            </View>
          </PressableScale>

          {/* Rappels de cours Row with Switch */}
          <View className="flex-row items-center justify-between p-3.5">
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-muted/70 items-center justify-center me-3 border border-border/50">
                <Bell size={17} color="#6D28D9" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('settings.reminders', 'Rappels de cours')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  30 min avant chaque séance
                </Text>
              </View>
            </View>

            <Switch
              value={remindersEnabled}
              onValueChange={setRemindersEnabled}
              trackColor={{ false: '#E8E1D8', true: '#CC4A0E' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Semaine universitaire Row */}
          <View className="flex-row items-center justify-between p-3.5">
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-muted/70 items-center justify-center me-3 border border-border/50">
                <Calendar size={17} color="#0F766E" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('settings.universityWeek', 'Semaine universitaire')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  Calendrier national algérien
                </Text>
              </View>
            </View>

            <View className="bg-muted/70 px-2.5 py-1 rounded-full border border-border/50">
              <Text className="text-xs font-bold text-ink">
                Début Dimanche
              </Text>
            </View>
          </View>
        </View>

        {/* 4. Section: OUTILS & PLANNING */}
        <Text className="text-xs font-bold uppercase tracking-wider text-ink-soft mb-2 ms-1 text-start">
          {t('settings.planningTools', 'Outils & Planning')}
        </Text>

        <View className="bg-surface rounded-2xl border border-border/80 overflow-hidden mb-5 shadow-2xs divide-y divide-border/50">
          {/* Suivi des Absences */}
          <PressableScale
            onPress={() => setAbsenceManagerVisible(true)}
            scaleTo={MotionScale.card}
            haptic="selection"
            className="flex-row items-center justify-between p-3.5"
          >
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-amber-500/10 items-center justify-center me-3 border border-amber-500/20">
                <UserCheck size={17} color="#B45309" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('absences.title', 'Suivi des absences')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  Quotas TD et TP (élimination à 3)
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color="#6B6258" />
          </PressableScale>

          {/* Devoirs & Tâches */}
          <PressableScale
            onPress={() => setReminderModalVisible(true)}
            scaleTo={MotionScale.card}
            haptic="selection"
            className="flex-row items-center justify-between p-3.5"
          >
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-violet-500/10 items-center justify-center me-3 border border-violet-500/20">
                <Bell size={17} color="#7C3AED" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('reminders.pageTitle', 'Devoirs & Préparations')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  Rappels personnalisés par module
                </Text>
              </View>
            </View>
            <View className="flex-row items-center gap-1.5">
              {(taskReminders || []).filter((t) => !t.isCompleted).length > 0 && (
                <View className="bg-violet-600 px-2 py-0.5 rounded-full">
                  <Text className="text-[10px] font-black text-white tabular-nums">
                    {(taskReminders || []).filter((t) => !t.isCompleted).length}
                  </Text>
                </View>
              )}
              <ChevronRight size={16} color="#6B6258" />
            </View>
          </PressableScale>

          {/* Exporter vers Agenda (.ics) */}
          <PressableScale
            onPress={handleExportCalendar}
            disabled={isExporting}
            scaleTo={MotionScale.card}
            haptic="selection"
            className="flex-row items-center justify-between p-3.5"
          >
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-teal-500/10 items-center justify-center me-3 border border-teal-500/20">
                <CalendarDays size={17} color="#0F766E" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('settings.exportCalendar', 'Exporter vers Google / Apple Agenda')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  Fichier .ics compatible calendrier
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color="#6B6258" />
          </PressableScale>

          {/* Rejoindre via Code / QR */}
          <PressableScale
            onPress={() => setJoinModalVisible(true)}
            scaleTo={MotionScale.card}
            haptic="selection"
            className="flex-row items-center justify-between p-3.5"
          >
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-primary-soft items-center justify-center me-3 border border-primary/20">
                <QrCode size={17} color="#CC4A0E" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('join.title', 'Rejoindre ou scanner un emploi')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  Code à 6 lettres ou QR code
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color="#6B6258" />
          </PressableScale>
        </View>

        {/* 5. Section: GÉNÉRAL */}
        <Text className="text-xs font-bold uppercase tracking-wider text-ink-soft mb-2 ms-1 text-start">
          {t('settings.general', 'Général')}
        </Text>

        <View className="bg-surface rounded-2xl border border-border/80 overflow-hidden mb-5 shadow-2xs divide-y divide-border/50">
          {/* Langue Row */}
          <PressableScale
            onPress={handleOpenLanguageModal}
            scaleTo={MotionScale.card}
            haptic="selection"
            className="flex-row items-center justify-between p-3.5"
            accessibilityRole="button"
          >
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-primary-soft items-center justify-center me-3 border border-primary/20">
                <Globe size={17} color="#CC4A0E" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('settings.language', 'Langue')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  Interface bilingue (Français / العربية)
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-1.5">
              <View className="bg-muted/70 px-2.5 py-1 rounded-full border border-border/50">
                <Text className="text-xs font-bold text-primary">
                  {language === 'ar' ? 'العربية' : 'Français'}
                </Text>
              </View>
              <ChevronRight size={16} color="#6B6258" />
            </View>
          </PressableScale>

          {/* À propos Row */}
          <View className="flex-row items-center justify-between p-3.5">
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-muted/70 items-center justify-center me-3 border border-border/50">
                <Info size={17} color="#1F1B16" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('settings.about', 'À propos')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  EmploiDz · v1.2.0
                </Text>
              </View>
            </View>

            <View className="bg-muted/70 px-2 py-0.5 rounded-md">
              <Text className="text-[11px] font-bold text-ink-soft">
                Édition Étudiante
              </Text>
            </View>
          </View>
        </View>

        {/* 6. Section: COMPTE & RÉINITIALISATION */}
        <Text className="text-xs font-bold uppercase tracking-wider text-ink-soft mb-2 ms-1 text-start">
          {t('settings.accountSection', 'Compte & Données')}
        </Text>

        <View className="bg-surface rounded-2xl border border-border/80 overflow-hidden mb-6 shadow-2xs divide-y divide-border/50">
          {/* Réinitialiser le planning */}
          <PressableScale
            onPress={handleResetTimetable}
            scaleTo={MotionScale.card}
            haptic="error"
            className="flex-row items-center justify-between p-3.5"
          >
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-danger/10 items-center justify-center me-3 border border-danger/20">
                <RefreshCw size={17} color="#DC2626" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-danger">
                  {t('settings.resetTimetable', 'Réinitialiser le planning')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  {"Recharger l'emploi officiel NTIC ING4-GL"}
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color="#DC2626" />
          </PressableScale>

          {/* Rejouer l'onboarding */}
          <PressableScale
            onPress={() => setOnboardingModalVisible(true)}
            scaleTo={MotionScale.card}
            haptic="selection"
            className="flex-row items-center justify-between p-3.5"
          >
            <View className="flex-row items-center flex-1 me-3 min-w-0">
              <View className="w-9 h-9 rounded-xl bg-primary-soft items-center justify-center me-3 border border-primary/20">
                <Sparkles size={17} color="#CC4A0E" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm font-bold text-ink">
                  {t('onboarding.replay', 'Présentation de bienvenue')}
                </Text>
                <Text className="text-xs text-ink-soft truncate mt-0.5">
                  Revoir le guide de démarrage
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color="#6B6258" />
          </PressableScale>
        </View>

        {/* 7. Stitch Constantine 2 Academic Footer */}
        <View className="items-center justify-center py-4 px-4 opacity-75">
          <Text className="text-[11px] font-bold text-ink-soft text-center">
            Université Constantine 2 · Abdelhamid Mehri
          </Text>
          <Text className="text-[10px] text-ink-soft text-center mt-0.5">
            {"Faculté des Nouvelles Technologies de l'Information et de la Communication (NTIC)"}
          </Text>
        </View>
      </ScrollView>

      {/* Language Selector Bottom Sheet */}
      <BottomSheet
        visible={languageModalVisible}
        onClose={() => setLanguageModalVisible(false)}
      >
        <View className="flex-col pt-1">
          <Text className="text-xl font-bold text-ink text-start mb-2">
            {t('settings.languageModalTitle', 'Changer la langue')}
          </Text>
          <Text className="text-xs text-ink-soft text-start mb-5 leading-5">
            {t('settings.languageModalDesc', 'Sélectionnez votre langue d’affichage.')}
          </Text>

          {/* Options: French and Arabic */}
          <View className="flex-col space-y-3 mb-6">
            {/* French Option */}
            <PressableScale
              onPress={() => setSelectedLangCandidate('fr')}
              scaleTo={MotionScale.card}
              haptic="selection"
              className={cn(
                'p-4 rounded-2xl border flex-row items-center justify-between my-1.5',
                selectedLangCandidate === 'fr'
                  ? 'bg-primary-soft/50 border-primary'
                  : 'bg-surface border-border'
              )}
            >
              <View>
                <Text className="text-base font-bold text-ink">
                  {t('settings.french', 'Français')}
                </Text>
                <Text className="text-xs text-ink-soft mt-0.5">
                  Français (Standard universitaire NTIC)
                </Text>
              </View>
              {selectedLangCandidate === 'fr' && (
                <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                  <Check size={14} color="#FFFFFF" strokeWidth={3} />
                </View>
              )}
            </PressableScale>

            {/* Arabic Option */}
            <PressableScale
              onPress={() => setSelectedLangCandidate('ar')}
              scaleTo={MotionScale.card}
              haptic="selection"
              className={cn(
                'p-4 rounded-2xl border flex-row items-center justify-between my-1.5',
                selectedLangCandidate === 'ar'
                  ? 'bg-primary-soft/50 border-primary'
                  : 'bg-surface border-border'
              )}
            >
              <View>
                <Text className="text-base font-bold text-ink">
                  {t('settings.arabic', 'العربية')}
                </Text>
                <Text className="text-xs text-ink-soft mt-0.5">
                  العربية (RTL)
                </Text>
              </View>
              {selectedLangCandidate === 'ar' && (
                <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                  <Check size={14} color="#FFFFFF" strokeWidth={3} />
                </View>
              )}
            </PressableScale>
          </View>

          {/* Confirm Button */}
          <Button
            variant="default"
            size="default"
            label={t('common.confirm', 'Confirmer')}
            onPress={handleApplyLanguage}
            className="w-full"
          />
        </View>
      </BottomSheet>

      {/* Luma-style Sign-In Sheet */}
      <SignInSheet
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
      />

      {/* Onboarding Presentation Modal */}
      <Modal
        visible={onboardingModalVisible}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <OnboardingView onFinish={() => setOnboardingModalVisible(false)} />
      </Modal>

      {/* Wise-Style Join Timetable & QR Scanner Modal */}
      <JoinTimetableModal
        visible={joinModalVisible}
        onClose={() => setJoinModalVisible(false)}
      />

      {/* Module-by-Module Absence Manager Modal */}
      <AbsenceManagerModal
        visible={absenceManagerVisible}
        onClose={() => setAbsenceManagerVisible(false)}
      />

      {/* Dedicated Homework & Reminders Modal */}
      <RemindersModal
        visible={reminderModalVisible}
        onClose={() => setReminderModalVisible(false)}
      />

      {/* Stitch Screen #3 - Group Picker Modal */}
      <GroupPickerModal
        visible={groupPickerVisible}
        onClose={() => setGroupPickerVisible(false)}
      />
    </SafeAreaView>
  );
}
