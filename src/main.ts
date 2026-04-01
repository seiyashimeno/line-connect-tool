import './styles/globals.css';
import { config } from './config';
import { logger } from './utils/logger';
import { changeView, showError, updateStudentName, updateParentName, showDebugButtons } from './ui/views';
import { setRegistrationCode, setStudentData, setLineUserId, setLineDisplayName } from './ui/state';
import { handleSubmit, retryFromError, closeLiff, changeDebugView } from './ui/handlers';
import { initializeLiff, getLineProfile } from './liff/manager';
import { getFriendlyErrorMessage } from './liff/helpers';
import { verifyCode } from './api/verify-code';
import { validateConfirmationCode } from './utils/validation';

async function main(): Promise<void> {
  try {
    // Show debug buttons if in debug mode
    showDebugButtons();

    // Attach event listeners
    const submitButton = document.getElementById('submit-button');
    if (submitButton) {
      submitButton.addEventListener('click', handleSubmit);
    }

    const retryButton = document.querySelectorAll('[onclick*="retryFromError"]')[0];
    if (retryButton) {
      retryButton.addEventListener('click', retryFromError);
    }

    const closeButton = document.querySelectorAll('[onclick*="closeLiff"]')[0];
    if (closeButton) {
      closeButton.addEventListener('click', closeLiff);
    }

    // Debug buttons
    if (config.debug) {
      const debugButtons = document.querySelectorAll('[onclick*="changeView"]');
      debugButtons.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const onclick = (e.target as HTMLElement).getAttribute('onclick');
          if (onclick) {
            const match = onclick.match(/changeView\('([^']+)'\)/);
            if (match) {
              changeDebugView(match[1]);
            }
          }
        });
      });
    }

    // Initialize LIFF
    changeView('loading');
    logger.log('Starting LIFF initialization...');

    // Get code from URL
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');

    const codeValidation = validateConfirmationCode(code || '');
    if (!codeValidation.valid) {
      showError(codeValidation.error || '無効なアクセスです。');
      return;
    }

    setRegistrationCode(code);

    // Initialize LIFF
    await initializeLiff();

    // Verify code
    logger.log('Verifying confirmation code:', code);
    const studentData = await verifyCode(code || '');

    if (studentData.error) {
      showError(studentData.error);
      return;
    }

    setStudentData(studentData);
    updateStudentName(studentData.student_name);

    // Get LINE profile
    const profile = await getLineProfile();
    setLineUserId(profile.userId);
    setLineDisplayName(profile.displayName);
    updateParentName(profile.displayName || '');

    // Show confirmation view
    changeView('confirm');
  } catch (error) {
    logger.error('Initialization error:', error);
    const friendlyMessage = error instanceof Error ? error.message : getFriendlyErrorMessage(error);
    showError(friendlyMessage);
  }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', main);
} else {
  main().catch((error) => {
    logger.error('Uncaught error:', error);
  });
}
