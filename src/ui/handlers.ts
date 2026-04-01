import { changeView, showError, updateSuccessSummary } from './views';
import {
  getRegistrationCode,
  getStudentData,
  getLineUserId,
  getLineDisplayName,
} from './state';
import { registerParent } from '../api/register-parent';
import { closeWindow } from '../liff/manager';
import { validateParentName, validateRelationship } from '../utils/validation';
import { logger } from '../utils/logger';

export async function handleSubmit(): Promise<void> {
  const parentNameInput = document.getElementById('parent-name') as HTMLInputElement;
  const relationshipSelect = document.getElementById('relationship') as HTMLSelectElement;
  const submitButton = document.getElementById('submit-button') as HTMLButtonElement;

  const parentName = parentNameInput?.value.trim() || '';
  const relationship = relationshipSelect?.value || '';

  // Validate inputs
  const nameValidation = validateParentName(parentName);
  if (!nameValidation.valid) {
    alert(nameValidation.error);
    return;
  }

  const relationshipValidation = validateRelationship(relationship);
  if (!relationshipValidation.valid) {
    alert(relationshipValidation.error);
    return;
  }

  try {
    submitButton.disabled = true;
    submitButton.textContent = '処理中...';

    const lineUserId = getLineUserId();
    const registrationCode = getRegistrationCode();
    const studentData = getStudentData();

    if (!lineUserId || !registrationCode || !studentData) {
      throw new Error('必要な情報が不足しています。');
    }

    logger.log('Registering parent with:', {
      lineUserId,
      registrationCode,
      parentName,
      relationship,
    });

    const result = await registerParent(
      lineUserId,
      registrationCode,
      parentName,
      relationship as 'father' | 'mother' | 'grandfather' | 'grandmother' | 'other'
    );

    if (!result.success) {
      throw new Error(result.error || '登録に失敗しました。');
    }

    updateSuccessSummary(studentData.student_name, parentName, relationship);
    changeView('success');
  } catch (error) {
    logger.error('Registration error:', error);
    const friendlyMessage = error instanceof Error ? error.message : '登録処理中にエラーが発生しました。';
    showError(friendlyMessage);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = '登録する';
  }
}

export function retryFromError(): void {
  window.location.reload();
}

export function closeLiff(): void {
  closeWindow();
}

// Debug handlers
export function changeDebugView(viewName: string): void {
  logger.log('Debug: changing view to', viewName);
  changeView(viewName as any);
}
