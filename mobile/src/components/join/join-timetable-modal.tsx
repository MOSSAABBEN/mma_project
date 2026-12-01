import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import {
  X,
  Hash,
  QrCode,
  ClipboardPaste,
  AlertCircle,
  ArrowRight,
  Camera,
} from 'lucide-react-native';
import { fetchTimetableByCode, joinTimetableByCode } from '@/lib/api-client';
import { useTimetableStore } from '@/store/timetable-store';
import { cn } from '@/lib/utils';

export interface JoinTimetableModalProps {
  visible: boolean;
  initialMode?: 'code' | 'scan';
  onClose: () => void;
  onSuccess?: (timetable: any) => void;
}

export const JoinTimetableModal: React.FC<JoinTimetableModalProps> = ({
  visible,
  initialMode = 'code',
  onClose,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const { loadServerTimetable } = useTimetableStore();

  const [mode, setMode] = useState<'code' | 'scan'>(initialMode);
  const [codeDigits, setCodeDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasScanned, setHasScanned] = useState(false);

  // Camera permissions hook
  const [permission, requestPermission] = useCameraPermissions();

  // Hidden text input ref for direct typing
  const hiddenInputRef = useRef<TextInput>(null);

  const [prevVisible, setPrevVisible] = useState(visible);

  // Synchronize state when modal becomes visible
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setMode(initialMode);
      setCodeDigits(['', '', '', '', '', '']);
      setErrorMessage(null);
      setHasScanned(false);
    }
  }

  // Focus input when code mode opens
  useEffect(() => {
    if (visible && initialMode === 'code') {
      const timer = setTimeout(() => {
        hiddenInputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [visible, initialMode]);

  const rawCode = codeDigits.join('').toUpperCase();
  const isCodeComplete = rawCode.length === 6;

  // Handle typing inside the 6-letter input
  const handleTextChange = (text: string) => {
    const sanitized = text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    const newDigits = ['', '', '', '', '', ''];
    for (let i = 0; i < sanitized.length; i++) {
      newDigits[i] = sanitized[i];
    }
    setCodeDigits(newDigits);
    setErrorMessage(null);

    // Auto-submit when all 6 digits are typed
    if (sanitized.length === 6) {
      executeJoin(sanitized);
    }
  };

  // Paste from clipboard shortcut
  const handlePaste = async () => {
    try {
      const clipboardText = await Clipboard.getStringAsync();
      if (!clipboardText) return;

      const matched = clipboardText.toUpperCase().match(/[A-Z0-9]{6}/);
      const codeToUse = matched ? matched[0] : clipboardText.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

      if (codeToUse.length === 6) {
        handleTextChange(codeToUse);
      } else {
        setErrorMessage(t('join.invalidLength'));
      }
    } catch {
      // Ignore clipboard error
    }
  };

  // Submit and join timetable
  const executeJoin = async (targetCode: string) => {
    const cleanCode = targetCode.trim().toUpperCase();
    if (cleanCode.length !== 6) {
      setErrorMessage(t('join.invalidLength'));
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const fetchResult = await fetchTimetableByCode(cleanCode);

      if (!fetchResult.success || !fetchResult.timetable) {
        setIsLoading(false);
        setErrorMessage(fetchResult.error || t('join.notFound'));
        setHasScanned(false);
        return;
      }

      joinTimetableByCode(cleanCode, 'ALL').catch(() => {});
      loadServerTimetable(fetchResult.timetable, fetchResult.sessions || []);

      setIsLoading(false);
      onClose();

      setTimeout(() => {
        Alert.alert(
          t('join.successTitle'),
          t('join.successMessage', {
            title: fetchResult.timetable.title,
            count: fetchResult.sessions?.length || 0,
          }),
          [{ text: t('common.done') }]
        );
        onSuccess?.(fetchResult.timetable);
      }, 250);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || t('join.serverError'));
      setHasScanned(false);
    }
  };

  // QR Barcode Scanned handler
  const handleBarcodeScanned = (scanningResult: { data: string }) => {
    if (hasScanned || isLoading) return;
    setHasScanned(true);

    const scannedData = scanningResult.data;
    let extractedCode = '';
    const urlMatch = scannedData.match(/\/t\/([A-Za-z0-9]{6})/);
    if (urlMatch && urlMatch[1]) {
      extractedCode = urlMatch[1].toUpperCase();
    } else {
      const plainMatch = scannedData.toUpperCase().match(/[A-Z0-9]{6}/);
      if (plainMatch) {
        extractedCode = plainMatch[0];
      }
    }

    if (extractedCode && extractedCode.length === 6) {
      handleTextChange(extractedCode);
      executeJoin(extractedCode);
    } else {
      setErrorMessage(t('join.notFound'));
      setHasScanned(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-ink/60 justify-end"
      >
        <View className="bg-surface rounded-t-3xl border-t border-border p-5 shadow-2xl max-h-[92%]">
          {/* Sheet Handle */}
          <View className="items-center mb-2">
            <View className="w-12 h-1.5 rounded-full bg-border" />
          </View>

          {/* Header Row */}
          <View className="flex-row items-center justify-between pb-3 border-b border-border/50">
            <Text className="text-base font-extrabold text-ink">
              {t('join.title', 'Rejoindre')}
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

          {/* Segmented Mode Selector (Code vs Scan) */}
          <View className="flex-row bg-[#EAE1D8]/60 p-1 rounded-full border border-border/70 my-4">
            <Pressable
              onPress={() => {
                setMode('code');
                setTimeout(() => hiddenInputRef.current?.focus(), 150);
              }}
              style={({ pressed }) => [
                {
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 9,
                  borderRadius: 999,
                  backgroundColor: mode === 'code' ? '#FFFFFF' : pressed ? 'rgba(255,255,255,0.4)' : 'transparent',
                },
                mode === 'code' ? { shadowColor: '#000', elevation: 1 } : {},
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'code' }}
            >
              <Hash size={15} color={mode === 'code' ? '#CC4A0E' : '#6B6258'} strokeWidth={2.2} />
              <Text
                className={cn(
                  'text-xs font-bold ms-1.5',
                  mode === 'code' ? 'text-primary' : 'text-ink-soft'
                )}
              >
                {t('join.enterCodeTab')}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setMode('scan');
                setHasScanned(false);
              }}
              style={({ pressed }) => [
                {
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 9,
                  borderRadius: 999,
                  backgroundColor: mode === 'scan' ? '#FFFFFF' : pressed ? 'rgba(255,255,255,0.4)' : 'transparent',
                },
                mode === 'scan' ? { shadowColor: '#000', elevation: 1 } : {},
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'scan' }}
            >
              <QrCode size={15} color={mode === 'scan' ? '#CC4A0E' : '#6B6258'} strokeWidth={2.2} />
              <Text
                className={cn(
                  'text-xs font-bold ms-1.5',
                  mode === 'scan' ? 'text-primary' : 'text-ink-soft'
                )}
              >
                {t('join.scanQrTab')}
              </Text>
            </Pressable>
          </View>

          {/* Mode 1: Saisis le code (Stitch Screen #4) */}
          {mode === 'code' && (
            <View className="py-2 items-center">
              <View className="items-center text-center mb-5">
                <Text className="text-xl font-extrabold text-ink text-center">
                  Rejoindre
                </Text>
                <Text className="text-xs text-ink-soft text-center mt-1">
                  Code à 6 caractères
                </Text>
                <Text className="text-[11px] text-ink-soft/70 text-center mt-0.5">
                  Fourni par votre délégué ou enseignant
                </Text>
              </View>

              {/* 6 Letterbox Boxes */}
              <Pressable
                onPress={() => hiddenInputRef.current?.focus()}
                className="flex-row justify-center items-center gap-2 mb-4"
              >
                {codeDigits.map((digit, index) => {
                  const isCurrent = rawCode.length === index;
                  const isFilled = digit.length > 0;
                  return (
                    <View
                      key={index}
                      className={cn(
                        'w-12 h-14 rounded-2xl border-2 items-center justify-center relative',
                        isCurrent
                          ? 'border-primary bg-white shadow-sm'
                          : isFilled
                          ? 'border-ink bg-white'
                          : 'border-border bg-[#F5EFE8]'
                      )}
                    >
                      <Text className="text-2xl font-black text-ink font-mono">
                        {digit}
                      </Text>
                      {isCurrent && (
                        <View className="absolute w-0.5 h-6 bg-primary rounded-full animate-pulse" />
                      )}
                    </View>
                  );
                })}
              </Pressable>

              {/* Hidden Transparent TextInput for Keyboard Hook */}
              <TextInput
                ref={hiddenInputRef}
                value={rawCode}
                onChangeText={handleTextChange}
                maxLength={6}
                autoCapitalize="characters"
                autoCorrect={false}
                keyboardType="ascii-capable"
                style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }}
              />

              {/* Paste Button & Clear Shortcut */}
              <View className="flex-row items-center justify-center mb-5">
                <Pressable
                  onPress={handlePaste}
                  className="flex-row items-center px-4 py-2 rounded-full border border-border bg-white active:bg-muted shadow-xs"
                  accessibilityRole="button"
                >
                  <ClipboardPaste size={14} color="#6B6258" />
                  <Text className="text-xs font-bold text-ink ms-1.5">
                    {t('join.pasteCode')}
                  </Text>
                </Pressable>
              </View>

              {/* Error Alert Box */}
              {errorMessage && (
                <View className="flex-row items-center p-3 rounded-2xl bg-danger/10 border border-danger/20 mb-4 w-full">
                  <AlertCircle size={18} color="#DC2626" />
                  <Text className="text-xs font-semibold text-danger ms-2 flex-1 text-start">
                    {errorMessage}
                  </Text>
                </View>
              )}

              {/* Primary Pill Button: Rejoindre (Stitch Screen #4) */}
              <Pressable
                onPress={() => executeJoin(rawCode)}
                disabled={!isCodeComplete || isLoading}
                className={cn(
                  'w-full py-4 rounded-full items-center justify-center flex-row shadow-sm min-h-[50px]',
                  isCodeComplete && !isLoading
                    ? 'bg-primary active:opacity-90'
                    : 'bg-border opacity-60'
                )}
                accessibilityRole="button"
              >
                {isLoading ? (
                  <>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text className="text-sm font-bold text-white ms-2">
                      {t('join.joining')}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text className="text-sm font-bold text-white me-2">
                      Rejoindre
                    </Text>
                    <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.5} />
                  </>
                )}
              </Pressable>
            </View>
          )}

          {/* Mode 2: Scanner un QR (Stitch Screen #15) */}
          {mode === 'scan' && (
            <View className="py-2 items-center">
              {!permission?.granted ? (
                <View className="w-full h-64 rounded-3xl bg-muted/40 border border-border items-center justify-center p-6 text-center">
                  <Camera size={36} color="#CC4A0E" strokeWidth={1.8} />
                  <Text className="text-sm font-bold text-ink mt-3 text-center">
                    {t('join.permissionCamera')}
                  </Text>
                  <Pressable
                    onPress={requestPermission}
                    className="mt-4 px-6 py-3 rounded-full bg-primary active:opacity-90"
                  >
                    <Text className="text-xs font-bold text-white">
                      {t('join.grantPermission')}
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View className="w-full h-72 rounded-3xl overflow-hidden border border-border relative bg-black">
                  <CameraView
                    style={StyleSheet.absoluteFill}
                    barcodeScannerSettings={{
                      barcodeTypes: ['qr'],
                    }}
                    onBarcodeScanned={hasScanned ? undefined : handleBarcodeScanned}
                  />

                  {/* Viewfinder Target Overlay */}
                  <View className="absolute inset-0 items-center justify-center">
                    <View className="w-48 h-48 border-2 border-primary rounded-3xl bg-primary/5 items-center justify-center">
                      {isLoading && <ActivityIndicator size="large" color="#CC4A0E" />}
                    </View>
                  </View>

                  {/* Scan Instructions Pill */}
                  <View className="absolute bottom-4 left-4 right-4 items-center">
                    <View className="bg-ink/80 px-4 py-2 rounded-full">
                      <Text className="text-xs font-semibold text-white">
                        {t('join.scanInstructions')}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Error Message */}
              {errorMessage && (
                <View className="flex-row items-center p-3 rounded-2xl bg-danger/10 border border-danger/20 mt-3 w-full">
                  <AlertCircle size={18} color="#DC2626" />
                  <Text className="text-xs font-semibold text-danger ms-2 flex-1">
                    {errorMessage}
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

