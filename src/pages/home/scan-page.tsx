import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions, type FlashMode } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReadarMark } from '@/components/readar/readar-mark';
import {
  ScanButtonPill,
  FrameGuide,
  ModeSwitch,
  ReadingLines,
  RoundButton,
  SCAN,
  Shutter,
  flashIcon,
} from '@/components/scan/scan-controls';
import { palette } from '@/theme/colors';
import { identifyBook, saveScan, ScanFailed, type ScanError } from '@/utils/identify-book';

type Mode = 'ocr' | 'text';
/** camera → reading (Flow 03, „Citesc pagina…”) → rezultat (Flow 05) sau failed. */
type Phase = 'camera' | 'reading' | 'failed';
const NEXT_FLASH: Record<FlashMode, FlashMode> = { auto: 'on', on: 'off', off: 'auto', screen: 'auto' };
const MAX_LINE = 200;

/**
 * Scanează (Figma → DEV · „Flow 02 — Cameră · OCR” și „Flow 04 — TEXT · scrie un rând”):
 * camera pe tot ecranul, cu cadrul paginii, declanșatorul-floare, galeria și blitzul;
 * sau, pe TEXT, un rând scris din carte. Apoi „Flow 03 — Recunosc textul…” și „Flow 05 — Rezultat”
 * (funcția Supabase identify-book: OCR cu Google Vision + căutare în Google Books).
 */
export function ScanPage() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const [mode, setMode] = useState<Mode>('ocr');
  const [flash, setFlash] = useState<FlashMode>('auto');
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [line, setLine] = useState('');
  const [phase, setPhase] = useState<Phase>('camera');
  const [error, setError] = useState<ScanError | null>(null);
  const [searching, setSearching] = useState(false);

  const modes = [
    { id: 'ocr' as const, label: 'OCR' },
    { id: 'text' as const, label: 'TEXT' },
  ];
  const panelH = 170 + insets.bottom;
  const frameW = Math.round(width * 0.62);
  const frameH = Math.round(frameW * 1.3);

  /** Trimite poza sau rândul la recunoaștere; la succes, deschide rezultatul (Flow 05). */
  const identify = async (input: { image: string } | { text: string }) => {
    setError(null);
    try {
      const result = await identifyBook(input);
      saveScan(result);
      router.replace({ pathname: '/scan-result', params: { result: JSON.stringify(result) } });
    } catch (e) {
      setError(e instanceof ScanFailed ? e.code : 'unavailable');
      return false;
    }
    return true;
  };

  const readPhoto = async (uri: string, base64?: string | null) => {
    setPhoto(uri);
    if (!base64) {
      setError('no_text');
      setPhase('failed');
      return;
    }
    setPhase('reading');
    const ok = await identify({ image: base64 });
    if (!ok) setPhase('failed');
  };

  const takePhoto = async () => {
    if (!camera.current || busy) return;
    setBusy(true);
    try {
      // Calitate mică: textul se citește la fel de bine, iar poza pleacă mai repede
      const picture = await camera.current.takePictureAsync({ quality: 0.4, base64: true });
      if (picture?.uri) await readPhoto(picture.uri, picture.base64);
    } catch (e) {
      console.warn('[scan] Poză:', e);
    } finally {
      setBusy(false);
    }
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.4, base64: true });
    const asset = !result.canceled ? result.assets[0] : null;
    if (asset?.uri) await readPhoto(asset.uri, asset.base64);
  };

  const retake = () => {
    setPhoto(null);
    setError(null);
    setPhase('camera');
  };

  const findByLine = async () => {
    setSearching(true);
    await identify({ text: line.trim() });
    setSearching(false);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    if (m === 'text' && phase === 'failed') retake();
  };

  const statusText =
    phase === 'reading' ? t('scan.reading') : phase === 'failed' && error ? t(`scan.errors.${error}`) : t('scan.hint');

  // —— Fără acces la cameră: explicăm și cerem (sau trimitem în Setări dacă a fost refuzat) ——
  if (mode === 'ocr' && permission && !permission.granted) {
    return (
      <View style={{ flex: 1, backgroundColor: SCAN.bg, paddingTop: insets.top + 8, paddingHorizontal: 32 }}>
        <StatusBar style="light" />
        <RoundButton icon="close" label={t('common.back')} onPress={() => router.back()} />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ReadarMark size={56} color={SCAN.cream} foldColor={SCAN.sakura} />
          <Text
            style={{
              marginTop: 24,
              fontFamily: 'EBGaramond_400Regular',
              fontSize: 30,
              lineHeight: 36,
              color: SCAN.cream,
            }}>
            {t('scan.permissionTitle')}
          </Text>
          <Text
            style={{ marginTop: 10, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 24, color: SCAN.muted }}>
            {permission.canAskAgain ? t('scan.permissionHelper') : t('scan.permissionDenied')}
          </Text>
          <View style={{ marginTop: 32 }}>
            <ScanButtonPill
              label={permission.canAskAgain ? t('scan.allowCamera') : t('scan.openSettings')}
              onPress={() => (permission.canAskAgain ? requestPermission() : Linking.openSettings())}
            />
          </View>
          <Pressable onPress={() => setMode('text')} hitSlop={10} style={{ marginTop: 20 }}>
            <Text style={{ fontFamily: 'Inter_500Medium', fontSize: 13, color: SCAN.cream, textAlign: 'center' }}>
              {t('scan.typeInstead')}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: SCAN.bg }}>
      <StatusBar style="light" />

      {/* Camera sau poza făcută / aleasă */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: panelH, overflow: 'hidden' }}>
        {photo ? (
          <Image source={{ uri: photo }} style={{ flex: 1 }} contentFit="cover" />
        ) : (
          permission?.granted && <CameraView ref={camera} style={{ flex: 1 }} facing="back" flash={flash} />
        )}

        {/* Cadrul paginii; cât citim poza, se aprind rândurile (Flow 03) */}
        {mode === 'ocr' && phase !== 'failed' && (
          <View
            pointerEvents="none"
            style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
            <FrameGuide width={frameW} height={frameH} />
            {phase === 'reading' && (
              <View style={{ position: 'absolute' }}>
                <ReadingLines width={frameW} height={frameH} />
              </View>
            )}
          </View>
        )}
      </View>

      {/* Sus: închidere, indicația, blitz */}
      <View
        style={{
          position: 'absolute',
          top: insets.top + 8,
          left: 20,
          right: 20,
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}>
        <RoundButton icon="close" label={t('common.back')} onPress={() => router.back()} />
        {mode === 'ocr' && !photo && (
          <RoundButton
            {...flashIcon(flash)}
            label={t('scan.flash', { mode: t(`scan.flashModes.${flash === 'screen' ? 'auto' : flash}`) })}
            onPress={() => setFlash(NEXT_FLASH[flash])}
          />
        )}
      </View>
      {mode === 'ocr' && (
        <View
          style={{ position: 'absolute', top: insets.top + 70, left: 0, right: 0, alignItems: 'center' }}
          pointerEvents="none">
          <View
            style={{
              backgroundColor: SCAN.bg,
              borderRadius: 999,
              paddingHorizontal: 16,
              paddingVertical: 8,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}>
            {phase !== 'camera' && <ReadarMark size={14} color={SCAN.cream} foldColor={SCAN.sakura} />}
            <Text
              accessibilityLiveRegion="polite"
              style={{ fontFamily: 'Inter_400Regular', fontSize: 12, color: SCAN.cream, maxWidth: width - 120 }}>
              {statusText}
            </Text>
          </View>
        </View>
      )}

      {/* Jos: panoul Yoru cu modurile, galeria și declanșatorul */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: panelH,
          backgroundColor: SCAN.bg,
          paddingTop: 20,
        }}>
        <ModeSwitch modes={modes} value={mode} onChange={switchMode} />

        {phase === 'failed' ? (
          <View style={{ marginTop: 20, paddingHorizontal: 32 }}>
            <ScanButtonPill label={t('scan.retake')} onPress={retake} />
            <Pressable onPress={() => switchMode('text')} hitSlop={10} style={{ marginTop: 14 }}>
              <Text style={{ fontFamily: 'Inter_500Medium', fontSize: 13, color: SCAN.cream, textAlign: 'center' }}>
                {t('scan.typeInstead')}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View
            style={{
              marginTop: 14,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 48,
            }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('scan.gallery')}
              onPress={pickFromGallery}
              disabled={phase !== 'camera'}
              style={{ alignItems: 'center', width: 52, opacity: phase === 'camera' ? 1 : 0.5 }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  backgroundColor: SCAN.raised,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Ionicons name="images-outline" size={20} color={SCAN.cream} />
              </View>
              <Text style={{ marginTop: 6, fontFamily: 'Inter_400Regular', fontSize: 10, color: SCAN.muted }}>
                {t('scan.gallery')}
              </Text>
            </Pressable>
            <Shutter
              label={t('scan.shutter')}
              onPress={takePhoto}
              disabled={busy || phase !== 'camera' || mode !== 'ocr' || !permission?.granted}
            />
            <View style={{ width: 52 }} />
          </View>
        )}
      </View>

      {/* TEXT: foaia de hârtie cu „Scrie un rând din carte” (Flow 04) */}
      {mode === 'text' && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          <View
            style={{
              backgroundColor: palette.light.paper,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              paddingTop: 10,
              paddingHorizontal: 28,
              paddingBottom: insets.bottom + 20,
            }}>
            <View
              style={{
                alignSelf: 'center',
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: palette.light.line,
              }}
            />
            <View style={{ marginTop: 16 }}>
              <ModeSwitchLight value={mode} onChange={switchMode} />
            </View>
            <Text
              style={{
                marginTop: 22,
                fontFamily: 'EBGaramond_400Regular',
                fontSize: 26,
                lineHeight: 31,
                color: palette.light.ink,
              }}>
              {t('scan.textTitle')}
            </Text>
            <Text style={{ marginTop: 4, fontFamily: 'Inter_400Regular', fontSize: 13, color: palette.light.inkMuted }}>
              {t('scan.textHelper')}
            </Text>
            <View
              style={{
                marginTop: 16,
                borderWidth: 1.2,
                borderColor: palette.light.ink,
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingTop: 12,
                paddingBottom: 8,
              }}>
              <TextInput
                value={line}
                onChangeText={(v) => {
                  setLine(v.slice(0, MAX_LINE));
                  setError(null);
                }}
                placeholder={t('scan.textPlaceholder')}
                placeholderTextColor={palette.light.inkWhisper}
                multiline
                autoFocus
                cursorColor={palette.light.fold}
                selectionColor={palette.light.fold}
                style={{
                  minHeight: 56,
                  fontFamily: 'EBGaramond_400Regular_Italic',
                  fontSize: 18,
                  lineHeight: 24,
                  color: palette.light.ink,
                }}
              />
              <Text
                style={{
                  alignSelf: 'flex-end',
                  fontFamily: 'Inter_400Regular',
                  fontSize: 10,
                  color: palette.light.inkMuted,
                }}>
                {line.length} / {MAX_LINE}
              </Text>
            </View>
            {error && (
              <Text
                style={{
                  marginTop: 10,
                  fontFamily: 'Inter_400Regular',
                  fontSize: 12,
                  lineHeight: 18,
                  color: palette.light.inkMuted,
                }}>
                {t(`scan.errors.${error === 'no_text' ? 'not_found' : error}`)}
              </Text>
            )}
            <View style={{ marginTop: 16 }}>
              <ScanButtonPill
                tone="indigo"
                label={searching ? t('scan.searching') : t('scan.findBook')}
                disabled={searching || line.trim().split(/\s+/).length < 2}
                onPress={findByLine}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

/** OCR | TEXT pe foaia de hârtie (text închis). */
function ModeSwitchLight({ value, onChange }: { value: Mode; onChange: (m: Mode) => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 48 }} accessibilityRole="tablist">
      {(['ocr', 'text'] as const).map((m) => {
        const active = m === value;
        return (
          <Pressable
            key={m}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(m)}
            hitSlop={12}
            style={{ alignItems: 'center' }}>
            <Text
              style={{
                fontFamily: active ? 'Inter_600SemiBold' : 'Inter_500Medium',
                fontSize: 12,
                letterSpacing: 2.9,
                color: active ? palette.light.ink : palette.light.inkMuted,
              }}>
              {m.toUpperCase()}
            </Text>
            <View
              style={{
                marginTop: 7,
                width: 4,
                height: 4,
                borderRadius: 2,
                backgroundColor: active ? palette.light.ink : 'transparent',
              }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
