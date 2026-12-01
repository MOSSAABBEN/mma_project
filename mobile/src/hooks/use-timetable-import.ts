import { useState, useRef } from 'react';
import { useRouter } from 'expo-router';
import {
  uploadTimetableForExtraction,
  ApiExtractResult,
} from '@/lib/api-client';
import { useTimetableStore } from '@/store/timetable-store';
import { SelectedImportFile } from '@/components/import/import-options-modal';
import { ExtractionStep } from '@/components/import/extraction-loading-modal';

export function useTimetableImport() {
  const router = useRouter();
  const { loadExtractedTimetable } = useTimetableStore();

  const [importOptionsVisible, setImportOptionsVisible] = useState(false);
  const [loadingVisible, setLoadingVisible] = useState(false);
  const [loadingStep, setLoadingStep] = useState<ExtractionStep>('uploading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const lastFileRef = useRef<SelectedImportFile | null>(null);

  const openImportModal = () => {
    setImportOptionsVisible(true);
  };

  const closeImportModal = () => {
    setImportOptionsVisible(false);
  };

  const closeLoadingModal = () => {
    setLoadingVisible(false);
    setErrorMessage(null);
  };

  const processFile = async (file: SelectedImportFile) => {
    lastFileRef.current = file;
    setImportOptionsVisible(false);
    setLoadingVisible(true);
    setLoadingStep('uploading');
    setErrorMessage(null);

    // Dynamic step progression for user feedback
    const readingTimer = setTimeout(() => {
      setLoadingStep('reading');
    }, 1800);

    const organizingTimer = setTimeout(() => {
      setLoadingStep('organizing');
    }, 7000);

    try {
      const result: ApiExtractResult = await uploadTimetableForExtraction({
        uri: file.uri,
        name: file.name,
        type: file.type,
      });

      clearTimeout(readingTimer);
      clearTimeout(organizingTimer);

      if (!result.success || !result.data) {
        setLoadingStep('error');
        setErrorMessage(
          result.error || "Une erreur est survenue lors de l'extraction."
        );
        return;
      }

      // Step 3: Organizing & loading into state
      setLoadingStep('organizing');

      setTimeout(() => {
        loadExtractedTimetable(result.data!);
        setLoadingStep('success');

        // Short success pause before taking user to review screen
        setTimeout(() => {
          setLoadingVisible(false);
          router.push('/review');
        }, 700);
      }, 500);
    } catch (err: any) {
      clearTimeout(readingTimer);
      clearTimeout(organizingTimer);
      setLoadingStep('error');
      setErrorMessage(
        err.message || 'Impossible de contacter le serveur de traitement.'
      );
    }
  };

  const retryLastImport = () => {
    if (lastFileRef.current) {
      processFile(lastFileRef.current);
    } else {
      closeLoadingModal();
      openImportModal();
    }
  };

  return {
    importOptionsVisible,
    loadingVisible,
    loadingStep,
    errorMessage,
    openImportModal,
    closeImportModal,
    closeLoadingModal,
    processFile,
    retryLastImport,
  };
}
