import { requireOptionalNativeModule } from 'expo';
import type { ComponentType } from 'react';

import { ScanUnavailable } from '@/pages/home/scan-unavailable';

/**
 * Camera și galeria sunt pachete native: există doar într-un build făcut după ce le-am instalat.
 * Încărcăm ecranul de scanare doar dacă sunt în aplicație; altfel arătăm un ecran care explică,
 * în loc ca aplicația să cadă („Cannot find native module 'ExpoCamera'”).
 */
const hasCamera = !!requireOptionalNativeModule('ExpoCamera') && !!requireOptionalNativeModule('ExponentImagePicker');

const Scan: ComponentType = hasCamera
  ? (require('@/pages/home/scan-page') as typeof import('@/pages/home/scan-page')).ScanPage
  : ScanUnavailable;

export default Scan;
