import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  Share,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import QRCode from 'react-native-qrcode-svg';
import * as Clipboard from 'expo-clipboard';
import {
  Copy,
  Check,
  Share2,
  X,
} from 'lucide-react-native';
import { getApiBaseUrl } from '@/lib/api-client';
import { cn } from '@/lib/utils';

export interface ShareQrModalProps {
  visible: boolean;
  code: string;
  title?: string;
  onClose: () => void;
  onDone: () => void;
}

export const ShareQrModal: React.FC<ShareQrModalProps> = ({
  visible,
  code,
  title,
  onClose,
  onDone,
}) => {
  const { t } = useTranslation();
  const [copiedCode, setCopiedCode] = useState(false);

  const baseUrl = getApiBaseUrl();
  const shareUrl = `${baseUrl}/t/${code}`;

  const handleCopyCode = async () => {
    if (!code) return;
    await Clipboard.setStringAsync(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2200);
  };

  const handleNativeShare = async () => {
    try {
      const message = t('share.shareMessage', {
        code,
        url: shareUrl,
      });

      await Share.share({
        message,
        title: title || t('common.appName'),
      });
    } catch (err) {
      console.error('Share error:', err);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onDone}
    >
      <View className="flex-1 bg-ink/60 justify-end">
        <Pressable className="flex-1" onPress={onDone} />

        <View className="bg-surface rounded-t-3xl pt-3 pb-8 px-5 border-t border-border shadow-2xl max-h-[92%]">
          {/* Sheet Handle */}
          <View className="items-center mb-2">
            <View className="w-12 h-1.5 rounded-full bg-border" />
          </View>

          {/* Header Bar */}
          <View className="flex-row items-center justify-between pb-3 border-b border-border/50">
            <Text className="text-base font-extrabold text-ink">
              Partager
            </Text>

            <Pressable
              onPress={onDone}
              className="w-8 h-8 rounded-full bg-muted items-center justify-center active:bg-border"
              accessibilityRole="button"
              accessibilityLabel={t('common.close', 'Fermer')}
            >
              <X size={16} color="#6B6258" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} className="pt-4">
            {/* Center Share Card - Stitch Screen #19 */}
            <View className="bg-white rounded-3xl p-6 border border-border/80 shadow-sm items-center text-center mb-5">
              {/* Promo Badge Pill */}
              <View className="flex-row items-center gap-2 px-3.5 py-1 rounded-full bg-[#FAF7F2] border border-border/70 mb-5">
                <View className="w-2 h-2 rounded-full bg-primary" />
                <Text className="text-xs font-bold tracking-wider text-ink uppercase">
                  {title || 'NTIC · ING4 · GL'}
                </Text>
              </View>

              {/* QR Code Container */}
              <View className="p-4 bg-white rounded-2xl border border-border/60 shadow-sm mb-5 items-center justify-center">
                <QRCode
                  value={shareUrl}
                  size={190}
                  color="#1F1B16"
                  backgroundColor="#FFFFFF"
                />
              </View>

              {/* Code Direct Label & Monospace Value */}
              <View className="items-center">
                <Text className="text-[11px] font-bold text-ink-soft uppercase tracking-widest mb-1">
                  Code direct
                </Text>
                <Text className="text-3xl font-extrabold tracking-[0.22em] text-ink font-mono select-all">
                  {code || 'K7M2QX'}
                </Text>
              </View>
            </View>

            {/* Action Buttons - Stitch Screen #19 */}
            <View className="gap-3 mb-3">
              {/* 1. Primary Full-Width Pill: Partager */}
              <Pressable
                onPress={handleNativeShare}
                className="w-full h-13 py-3.5 rounded-full bg-primary flex-row items-center justify-center gap-2 shadow-sm active:opacity-90 min-h-[48px]"
              >
                <Share2 size={18} color="#FFFFFF" strokeWidth={2.2} />
                <Text className="text-sm font-bold text-white">
                  Partager
                </Text>
              </Pressable>

              {/* 2. Secondary Full-Width Pill: Copier le code */}
              <Pressable
                onPress={handleCopyCode}
                className={cn(
                  'w-full h-13 py-3.5 rounded-full flex-row items-center justify-center gap-2 active:opacity-90 min-h-[48px]',
                  copiedCode
                    ? 'bg-success/15 border border-success/30'
                    : 'bg-secondary-fixed'
                )}
              >
                {copiedCode ? (
                  <>
                    <Check size={18} color="#15803D" strokeWidth={2.5} />
                    <Text className="text-sm font-bold text-success">
                      Code copié !
                    </Text>
                  </>
                ) : (
                  <>
                    <Copy size={18} color="#CC4A0E" strokeWidth={2.2} />
                    <Text className="text-sm font-bold text-primary">
                      Copier le code
                    </Text>
                  </>
                )}
              </Pressable>
            </View>

            {/* Hint Caption */}
            <Text className="text-xs text-center text-ink-soft mb-2">
              Tes camarades scannent ou saisissent le code
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

