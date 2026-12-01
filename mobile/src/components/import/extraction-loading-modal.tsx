import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  Check,
  AlertCircle,
  Calendar,
  Clock,
  RefreshCw,
  Upload,
} from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ExtractionStep = 'uploading' | 'reading' | 'organizing' | 'success' | 'error';

export interface ExtractionLoadingModalProps {
  visible: boolean;
  step: ExtractionStep;
  errorMessage?: string | null;
  onRetry?: () => void;
  onClose?: () => void;
}

export const ExtractionLoadingModal: React.FC<ExtractionLoadingModalProps> = ({
  visible,
  step,
  errorMessage,
  onRetry,
  onClose,
}) => {
  const { t } = useTranslation();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [prevVisible, setPrevVisible] = useState(visible);

  // Reset timer on open
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setElapsedSeconds(0);
    }
  }

  useEffect(() => {
    if (!visible || step === 'error' || step === 'success') {
      return;
    }

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [visible, step]);

  const stepsList = [
    {
      id: 'uploading',
      icon: Upload,
      title: 'Envoi',
      activeWhen: step === 'uploading',
      doneWhen: ['reading', 'organizing', 'success'].includes(step),
    },
    {
      id: 'reading',
      icon: Calendar,
      title: 'Lecture du tableau',
      activeWhen: step === 'reading',
      doneWhen: ['organizing', 'success'].includes(step),
    },
    {
      id: 'organizing',
      icon: Clock,
      title: 'Organisation des séances',
      activeWhen: step === 'organizing',
      doneWhen: step === 'success',
    },
  ];

  const isError = step === 'error';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={isError ? onClose : undefined}
    >
      <View className="flex-1 bg-ink/60 items-center justify-center px-5">
        <View className="w-full max-w-sm bg-surface rounded-3xl p-6 border border-border shadow-2xl items-center">
          {/* Duotone Architectural Calendar Icon / Orb - Stitch Screen #6 */}
          <View className="relative w-24 h-24 items-center justify-center mb-4">
            <View className="absolute inset-0 rounded-full bg-secondary-fixed/40 animate-pulse" />
            <View className="w-20 h-20 rounded-full bg-[#FAF7F2] border border-border items-center justify-center shadow-sm">
              {isError ? (
                <AlertCircle size={36} color="#BA1A1A" strokeWidth={2.2} />
              ) : (
                <Calendar size={36} color="#CC4A0E" strokeWidth={2.2} />
              )}
            </View>
          </View>

          {/* Title & Subtitle - Stitch Screen #6 */}
          <Text className="text-lg font-extrabold text-ink text-center mb-1">
            {isError ? t('extraction.errorTitle') : 'Lecture de ton emploi du temps'}
          </Text>

          <Text className="text-xs text-ink-soft text-center mb-5">
            {isError
              ? errorMessage || t('common.appName')
              : `Traitement structuré du document universitaire • ${elapsedSeconds}s`}
          </Text>

          {/* Error view */}
          {isError ? (
            <View className="w-full">
              <View className="bg-danger/10 border border-danger/20 rounded-2xl p-3.5 mb-5">
                <Text className="text-xs text-danger font-medium leading-5 text-start">
                  {errorMessage || "Une erreur inattendue est survenue lors de l'extraction."}
                </Text>
              </View>

              <View className="flex-row gap-3 w-full">
                {onClose && (
                  <Button
                    variant="outline"
                    onPress={onClose}
                    className="flex-1 rounded-full"
                  >
                    <Text className="text-sm font-bold text-ink">
                      {t('extraction.close')}
                    </Text>
                  </Button>
                )}
                {onRetry && (
                  <Button
                    variant="default"
                    onPress={onRetry}
                    className="flex-1 flex-row items-center justify-center gap-1.5 rounded-full bg-primary"
                  >
                    <RefreshCw size={15} color="#FFFFFF" />
                    <Text className="text-sm font-bold text-white ms-1.5">
                      {t('extraction.retry')}
                    </Text>
                  </Button>
                )}
              </View>
            </View>
          ) : (
            /* Active 3-Step Progress view - Stitch Screen #6 */
            <View className="w-full">
              {/* Segmented Progress Bar */}
              <View className="flex-row gap-2 w-full h-1.5 mb-5">
                <View
                  className={cn(
                    'flex-1 h-full rounded-full transition-all duration-300',
                    ['uploading', 'reading', 'organizing', 'success'].includes(step)
                      ? 'bg-primary'
                      : 'bg-border'
                  )}
                />
                <View
                  className={cn(
                    'flex-1 h-full rounded-full transition-all duration-300',
                    ['reading', 'organizing', 'success'].includes(step)
                      ? 'bg-primary'
                      : 'bg-border'
                  )}
                />
                <View
                  className={cn(
                    'flex-1 h-full rounded-full transition-all duration-300',
                    ['organizing', 'success'].includes(step)
                      ? 'bg-primary'
                      : 'bg-border'
                  )}
                />
              </View>

              {/* Steps List */}
              <View className="gap-2.5 mb-5">
                {stepsList.map((item) => {
                  return (
                    <View
                      key={item.id}
                      className={cn(
                        'flex-row items-center justify-between p-3 rounded-2xl border',
                        item.activeWhen
                          ? 'bg-surface border-primary/40 shadow-sm'
                          : item.doneWhen
                          ? 'bg-surface border-border/80'
                          : 'bg-muted/40 border-border/40 opacity-60'
                      )}
                    >
                      <View className="flex-row items-center gap-3 flex-1 pr-2">
                        <View
                          className={cn(
                            'w-7 h-7 rounded-full items-center justify-center',
                            item.doneWhen
                              ? 'bg-secondary-fixed'
                              : item.activeWhen
                              ? 'bg-primary-soft'
                              : 'bg-border'
                          )}
                        >
                          {item.doneWhen ? (
                            <Check size={14} color="#CC4A0E" strokeWidth={3} />
                          ) : item.activeWhen ? (
                            <ActivityIndicator size="small" color="#CC4A0E" />
                          ) : (
                            <Clock size={14} color="#6B6258" />
                          )}
                        </View>

                        <Text
                          className={cn(
                            'text-xs truncate text-start',
                            item.activeWhen
                              ? 'font-bold text-ink'
                              : item.doneWhen
                              ? 'font-semibold text-ink'
                              : 'text-ink-soft'
                          )}
                        >
                          {item.title}
                        </Text>
                      </View>

                      {/* Status Chip */}
                      <View
                        className={cn(
                          'px-2 py-0.5 rounded-full',
                          item.doneWhen
                            ? 'bg-secondary-fixed'
                            : item.activeWhen
                            ? 'bg-primary-soft'
                            : 'bg-muted'
                        )}
                      >
                        <Text
                          className={cn(
                            'text-[10px] font-bold uppercase tracking-wider',
                            item.doneWhen
                              ? 'text-primary'
                              : item.activeWhen
                              ? 'text-primary'
                              : 'text-ink-soft'
                          )}
                        >
                          {item.doneWhen
                            ? 'Terminé'
                            : item.activeWhen
                            ? 'En cours'
                            : 'En attente'}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Bottom Cancel Button */}
              {onClose && (
                <Pressable
                  onPress={onClose}
                  className="w-full py-2.5 items-center justify-center min-h-[44px] active:opacity-60"
                >
                  <Text className="text-xs font-semibold text-ink-soft">
                    Annuler
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

