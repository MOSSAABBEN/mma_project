import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  Alert,
  Platform,
  Linking,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import {
  Camera,
  UploadCloud,
  Check,
  Lightbulb,
  X,
} from 'lucide-react-native';
import { cn } from '@/lib/utils';

export interface SelectedImportFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

export interface ImportOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectFile: (file: SelectedImportFile) => void;
}

const MAX_FILE_SIZE_BYTES = 6 * 1024 * 1024; // 6 MB

export const ImportOptionsModal: React.FC<ImportOptionsModalProps> = ({
  visible,
  onClose,
  onSelectFile,
}) => {
  const { t } = useTranslation();
  const [selectedMethod, setSelectedMethod] = useState<'file' | 'camera' | null>('file');

  const handleCameraLaunch = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          t('import.permissionDenied'),
          t('import.permissionCamera'),
          [
            { text: t('common.cancel'), style: 'cancel' },
            {
              text: t('import.openSettings'),
              onPress: () => {
                if (Platform.OS === 'ios') {
                  Linking.openURL('app-settings:');
                } else {
                  Linking.openSettings();
                }
              },
            },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE_BYTES) {
          Alert.alert(t('common.appName'), t('import.fileTooLarge'));
          return;
        }

        onClose();
        onSelectFile({
          uri: asset.uri,
          name: asset.fileName || `scan-${Date.now()}.jpg`,
          type: asset.mimeType || 'image/jpeg',
          size: asset.fileSize,
        });
      }
    } catch (err) {
      console.error('Camera error:', err);
    }
  };

  const handleDocumentLaunch = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        if (file.size && file.size > MAX_FILE_SIZE_BYTES) {
          Alert.alert(t('common.appName'), t('import.fileTooLarge'));
          return;
        }

        onClose();
        onSelectFile({
          uri: file.uri,
          name: file.name || `timetable-${Date.now()}.pdf`,
          type: file.mimeType || (file.name.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
          size: file.size,
        });
      }
    } catch (err) {
      console.error('Document picker error:', err);
    }
  };

  const handleContinue = () => {
    if (selectedMethod === 'camera') {
      handleCameraLaunch();
    } else if (selectedMethod === 'file') {
      handleDocumentLaunch();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-ink/50 justify-end">
        <Pressable className="flex-1" onPress={onClose} />

        <View className="bg-surface rounded-t-3xl pt-3 pb-8 px-5 border-t border-border shadow-2xl max-h-[92%]">
          {/* Sheet Handle */}
          <View className="items-center mb-2">
            <View className="w-12 h-1.5 rounded-full bg-border" />
          </View>

          {/* Top Header Bar */}
          <View className="flex-row items-center justify-between pb-3 border-b border-border/50">
            <Text className="text-base font-extrabold text-ink">
              Ajouter un emploi du temps
            </Text>

            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-muted items-center justify-center active:bg-border"
              accessibilityRole="button"
              accessibilityLabel={t('common.close', 'Fermer')}
            >
              <X size={16} color="#6B6258" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} className="pt-4">
            {/* Stepper de progression (Étape 1 sur 3) - Stitch Screen #5 */}
            <View className="mb-5">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-xs font-bold text-primary">
                  Étape 1 sur 3
                </Text>
                <Text className="text-xs text-ink-soft">
                  {"Import de l'emploi du temps"}
                </Text>
              </View>
              {/* 3 Segmented Bars */}
              <View className="flex-row gap-2 w-full h-1.5">
                <View className="flex-1 h-full bg-primary rounded-full" />
                <View className="flex-1 h-full bg-border rounded-full" />
                <View className="flex-1 h-full bg-border rounded-full" />
              </View>
            </View>

            {/* Section Headline */}
            <View className="mb-5">
              <Text className="text-xl font-extrabold text-ink text-start">
                Sélectionnez la source
              </Text>
              <Text className="text-xs text-ink-soft text-start mt-1 leading-4">
                {"Importez votre emploi du temps universitaire pour démarrer l'analyse automatique."}
              </Text>
            </View>

            {/* Options Cards */}
            <View className="gap-3 mb-5">
              {/* Option 1: Photo / PDF File */}
              <Pressable
                onPress={() => setSelectedMethod('file')}
                className={cn(
                  'flex-row items-center p-4 rounded-2xl border-2 bg-surface active:scale-[0.99] transition-all',
                  selectedMethod === 'file'
                    ? 'border-primary bg-primary-soft/10 shadow-sm'
                    : 'border-border'
                )}
                accessibilityRole="radio"
                accessibilityState={{ selected: selectedMethod === 'file' }}
              >
                <View className="w-12 h-12 rounded-2xl bg-secondary-fixed items-center justify-center me-3.5">
                  <UploadCloud size={24} color="#CC4A0E" strokeWidth={2} />
                </View>

                <View className="flex-1 pr-2">
                  <Text className="text-sm font-bold text-ink text-start">
                    Choisir une photo ou un PDF
                  </Text>
                  <Text className="text-xs text-ink-soft text-start mt-0.5 leading-4">
                    Fichier image ou document numérisé
                  </Text>
                </View>

                {/* Radio Circle */}
                <View
                  className={cn(
                    'w-6 h-6 rounded-full items-center justify-center border',
                    selectedMethod === 'file'
                      ? 'bg-primary border-primary'
                      : 'border-border bg-muted'
                  )}
                >
                  {selectedMethod === 'file' && (
                    <Check size={14} color="#FFFFFF" strokeWidth={3} />
                  )}
                </View>
              </Pressable>

              {/* Option 2: Appareil photo */}
              <Pressable
                onPress={() => setSelectedMethod('camera')}
                className={cn(
                  'flex-row items-center p-4 rounded-2xl border-2 bg-surface active:scale-[0.99] transition-all',
                  selectedMethod === 'camera'
                    ? 'border-primary bg-primary-soft/10 shadow-sm'
                    : 'border-border'
                )}
                accessibilityRole="radio"
                accessibilityState={{ selected: selectedMethod === 'camera' }}
              >
                <View className="w-12 h-12 rounded-2xl bg-secondary-fixed items-center justify-center me-3.5">
                  <Camera size={24} color="#CC4A0E" strokeWidth={2} />
                </View>

                <View className="flex-1 pr-2">
                  <Text className="text-sm font-bold text-ink text-start">
                    Prendre une photo
                  </Text>
                  <Text className="text-xs text-ink-soft text-start mt-0.5 leading-4">
                    {"Utiliser l'appareil photo du téléphone"}
                  </Text>
                </View>

                {/* Radio Circle */}
                <View
                  className={cn(
                    'w-6 h-6 rounded-full items-center justify-center border',
                    selectedMethod === 'camera'
                      ? 'bg-primary border-primary'
                      : 'border-border bg-muted'
                  )}
                >
                  {selectedMethod === 'camera' && (
                    <Check size={14} color="#FFFFFF" strokeWidth={3} />
                  )}
                </View>
              </Pressable>
            </View>

            {/* Conseils Box - Stitch Screen #5 */}
            <View className="rounded-2xl bg-[#FBF8F4] border border-border p-4 mb-6">
              <View className="flex-row items-center gap-2 mb-2.5">
                <Lightbulb size={18} color="#CC4A0E" />
                <Text className="text-sm font-bold text-ink">
                  Conseils
                </Text>
              </View>

              <View className="space-y-2 gap-2">
                <View className="flex-row items-center gap-2.5">
                  <View className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <Text className="text-xs text-ink">
                    Cadre tout le tableau
                  </Text>
                </View>
                <View className="flex-row items-center gap-2.5">
                  <View className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <Text className="text-xs text-ink">
                    Évite les reflets
                  </Text>
                </View>
                <View className="flex-row items-center gap-2.5">
                  <View className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <Text className="text-xs text-ink">
                    Photo bien droite
                  </Text>
                </View>
              </View>
            </View>

            {/* Primary Action Button: Continuer */}
            <Pressable
              onPress={handleContinue}
              disabled={!selectedMethod}
              className={cn(
                'w-full py-4 rounded-full items-center justify-center min-h-[50px] shadow-sm mb-4',
                selectedMethod
                  ? 'bg-primary active:opacity-90'
                  : 'bg-border opacity-60'
              )}
            >
              <Text
                className={cn(
                  'text-base font-bold',
                  selectedMethod ? 'text-white' : 'text-ink-soft'
                )}
              >
                Continuer
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

