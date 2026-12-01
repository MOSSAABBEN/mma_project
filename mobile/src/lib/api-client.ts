import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

export interface ExtractedSessionPayload {
  day: 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';
  group: string;
  start: string;
  end: string;
  module: string;
  type: 'cours' | 'td' | 'tp';
  teacher: string | null;
  room: string | null;
  confidence: 'high' | 'low';
}

export interface ExtractedTimetableResponse {
  title: string;
  sessions: ExtractedSessionPayload[];
}

export interface ApiExtractResult {
  success: boolean;
  data?: ExtractedTimetableResponse;
  error?: string;
  details?: any;
}

/**
 * Dynamically resolves the API server base URL.
 * Prefers EXPO_PUBLIC_API_URL, then dynamically extracts host from Expo Go's hostUri.
 */
export function getApiBaseUrl(): string {
  // Web browser environment: always talk directly to localhost:3000 or the web host
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        return 'http://localhost:3000';
      }
      return `http://${window.location.hostname}:3000`;
    }
    return 'http://localhost:3000';
  }

  // If in Expo Go (Native iOS/Android), dynamically extract computer's active IP from hostUri
  // This automatically adapts whenever DHCP reassigns the computer's IP (e.g. 192.168.1.7)
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://${host}:3000`;
  }

  // Static environment variable fallback (e.g. production domain or explicit override)
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  }

  // Android emulator fallback
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }

  return 'http://localhost:3000';
}

/**
 * Upload an image or PDF to the backend /api/extract route.
 * On Native (Android / iOS): uses FileSystem.uploadAsync for streaming multipart upload directly from disk.
 * On Web: uses standard fetch with Blob.
 */
export async function uploadTimetableForExtraction(file: {
  uri: string;
  name: string;
  type: string;
}): Promise<ApiExtractResult> {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/api/extract`;

  try {
    // 1. Native mobile (Android & iOS): Use FileSystem.uploadAsync
    if (Platform.OS !== 'web') {
      const uploadResult = await FileSystem.uploadAsync(endpoint, file.uri, {
        httpMethod: 'POST',
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        fieldName: 'file',
        mimeType: file.type || 'image/jpeg',
      });

      let json: any = null;
      try {
        json = JSON.parse(uploadResult.body);
      } catch {
        json = null;
      }

      if (uploadResult.status < 200 || uploadResult.status >= 300) {
        return {
          success: false,
          error:
            json?.error ||
            `Erreur serveur (${uploadResult.status}) lors de l'extraction.`,
          details: json?.details,
        };
      }

      if (!json?.success || !json?.data) {
        return {
          success: false,
          error: "Le serveur n'a pas renvoyé de données valides.",
        };
      }

      return {
        success: true,
        data: json.data,
      };
    }

    // 2. Web fallback: fetch blob from local uri and append to standard FormData
    const fileResponse = await fetch(file.uri);
    const blob = await fileResponse.blob();

    const formData = new FormData();
    formData.append('file', blob, file.name || 'timetable-upload.jpg');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        error:
          json?.error ||
          `Erreur serveur (${response.status}): ${response.statusText}`,
        details: json?.details,
      };
    }

    if (!json?.success || !json?.data) {
      return {
        success: false,
        error: "Le serveur n'a pas renvoyé de données valides.",
      };
    }

    return {
      success: true,
      data: json.data,
    };
  } catch (err: any) {
    console.error('Extraction upload error:', err);

    if (err.name === 'AbortError') {
      return {
        success: false,
        error:
          "Le délai d'attente est dépassé (60s). L'analyse par l'IA a pris trop de temps.",
      };
    }

    const isNetworkError =
      err.message?.includes('Network request failed') ||
      err.message?.includes('Failed to fetch');

    return {
      success: false,
      error: isNetworkError
        ? `Impossible de joindre le serveur (${baseUrl}). Assurez-vous que le serveur API est démarré sur votre machine et accessible sur le même réseau Wi-Fi.`
        : err.message || "Une erreur inattendue est survenue lors de l'envoi.",
    };
  }
}

export interface SaveTimetablePayload {
  title: string;
  sourceFileUrl?: string | null;
  sessions: {
    day: 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';
    group: string;
    start: string;
    end: string;
    module: string;
    type: 'cours' | 'td' | 'tp';
    teacher?: string | null;
    room?: string | null;
    confidence?: 'high' | 'low';
  }[];
}

export interface SaveTimetableResult {
  success: boolean;
  id?: string;
  code?: string;
  error?: string;
}

/**
 * Saves the reviewed timetable and its sessions to PostgreSQL via POST /api/timetables.
 * Returns the created timetable ID and unique 6-character short code.
 */
export async function saveTimetableToServer(
  payload: SaveTimetablePayload,
  userId?: string
): Promise<SaveTimetableResult> {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/api/timetables`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userId ? { 'x-user-id': userId } : {}),
      },
      body: JSON.stringify(payload),
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        error:
          json?.error ||
          `Erreur de sauvegarde (${response.status}): ${response.statusText}`,
      };
    }

    if (!json?.success || !json?.code) {
      return {
        success: false,
        error: "Le serveur n'a pas renvoyé de code d'accès valide.",
      };
    }

    return {
      success: true,
      id: json.id,
      code: json.code,
    };
  } catch (err: any) {
    console.error('Save timetable error:', err);
    const isNetworkError =
      err.message?.includes('Network request failed') ||
      err.message?.includes('Failed to fetch');

    return {
      success: false,
      error: isNetworkError
        ? `Impossible de contacter le serveur (${baseUrl}).`
        : err.message || "Une erreur est survenue lors de l'enregistrement.",
    };
  }
}

export interface FetchTimetableResult {
  success: boolean;
  timetable?: any;
  sessions?: any[];
  error?: string;
}

/**
 * Fetches a published timetable and its sessions by its 6-character short code.
 */
export async function fetchTimetableByCode(code: string): Promise<FetchTimetableResult> {
  const baseUrl = getApiBaseUrl();
  const cleanCode = code.trim().toUpperCase();
  const endpoint = `${baseUrl}/api/timetables/${cleanCode}`;

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        error:
          json?.error ||
          (response.status === 404
            ? "Emploi du temps introuvable. Veuillez vérifier le code."
            : `Erreur serveur (${response.status})`),
      };
    }

    if (!json?.success || !json?.timetable) {
      return {
        success: false,
        error: "Données de l'emploi du temps invalides.",
      };
    }

    return {
      success: true,
      timetable: json.timetable,
      sessions: json.sessions || [],
    };
  } catch (err: any) {
    console.error('Fetch timetable error:', err);
    const isNetworkError =
      err.message?.includes('Network request failed') ||
      err.message?.includes('Failed to fetch');

    return {
      success: false,
      error: isNetworkError
        ? `Impossible de contacter le serveur (${baseUrl}).`
        : err.message || "Une erreur est survenue lors de la récupération.",
    };
  }
}

export interface JoinTimetableResult {
  success: boolean;
  message?: string;
  membership?: any;
  error?: string;
}

/**
 * Joins a timetable by short code and optionally assigns student group (G1, G2, ALL).
 */
export async function joinTimetableByCode(
  code: string,
  group: string = 'ALL',
  userId?: string
): Promise<JoinTimetableResult> {
  const baseUrl = getApiBaseUrl();
  const cleanCode = code.trim().toUpperCase();
  const endpoint = `${baseUrl}/api/timetables/${cleanCode}/join`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userId ? { 'x-user-id': userId } : {}),
      },
      body: JSON.stringify({ group }),
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        error: json?.error || `Erreur d'adhésion (${response.status})`,
      };
    }

    return {
      success: true,
      message: json?.message,
      membership: json?.membership,
    };
  } catch (err: any) {
    console.error('Join timetable error:', err);
    return {
      success: false,
      error: err.message || "Impossible de rejoindre l'emploi du temps.",
    };
  }
}

export interface FetchUserTimetableResult {
  success: boolean;
  timetable?: any;
  sessions?: any[];
  error?: string;
}

/**
 * Fetches the authenticated user's timetable and sessions from the server via GET /api/timetables.
 */
export async function fetchUserTimetable(userId: string): Promise<FetchUserTimetableResult> {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/api/timetables`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
      },
      signal: controller.signal,
    }).finally(() => clearTimeout(timeoutId));

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        error: json?.error || `Erreur serveur (${response.status})`,
      };
    }

    return {
      success: true,
      timetable: json?.timetable,
      sessions: json?.sessions || [],
    };
  } catch {
    // Graceful offline fallback: if backend server is not running, log info and don't block app
    console.warn(`[Sync] Serveur API (${baseUrl}) actuellement hors-ligne ou non joignable.`);
    return {
      success: false,
      error: 'Serveur indisponible',
    };
  }
}


