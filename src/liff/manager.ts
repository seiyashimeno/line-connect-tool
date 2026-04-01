import { config } from '../config';
import { logger } from '../utils/logger';
import type { LiffProfile } from '../types/liff';

declare global {
  interface Window {
    liff: any;
  }
}

export async function initializeLiff(): Promise<void> {
  logger.log('Initializing LIFF with ID:', config.liffId);

  try {
    await window.liff.init({ liffId: config.liffId });
    logger.log('LIFF initialized successfully');
    logger.log('Is in client:', window.liff.isInClient());
    logger.log('Is logged in:', window.liff.isLoggedIn());
  } catch (error) {
    logger.error('LIFF init error:', error);
    throw new Error('LINEアプリで開いてください。ブラウザからは利用できません。');
  }
}

export async function getLineProfile(): Promise<LiffProfile> {
  if (!window.liff.isLoggedIn()) {
    window.liff.login({ redirectUri: window.location.href });
    throw new Error('LINE login redirected');
  }

  const profile = await window.liff.getProfile();
  logger.log('LINE Profile:', profile);

  return {
    userId: profile.userId,
    displayName: profile.displayName,
    pictureUrl: profile.pictureUrl,
    statusMessage: profile.statusMessage,
  };
}

export function closeWindow(): void {
  if (window.liff.isInClient()) {
    window.liff.closeWindow();
  } else {
    window.close();
  }
}
