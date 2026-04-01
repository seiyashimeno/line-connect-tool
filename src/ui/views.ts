import { config } from '../config';
import { logger } from '../utils/logger';

export type ViewName = 'loading' | 'error' | 'confirm' | 'success';

const VIEW_IDS: Record<ViewName, string> = {
  loading: 'view-loading',
  error: 'view-error',
  confirm: 'view-confirm',
  success: 'view-success',
};

export function changeView(viewName: ViewName): void {
  logger.log('Changing view to:', viewName);

  const views: ViewName[] = ['loading', 'error', 'confirm', 'success'];
  views.forEach((view) => {
    const element = document.getElementById(VIEW_IDS[view]);
    if (element) {
      element.classList.toggle('hidden', view !== viewName);
    }
  });
}

export function showError(message: string): void {
  const errorMessageElement = document.getElementById('error-message');
  if (errorMessageElement) {
    errorMessageElement.innerHTML = message;
  }
  changeView('error');
}

export function showDebugButtons(): void {
  if (config.debug) {
    const debugButtons = document.getElementById('debug-buttons');
    if (debugButtons) {
      debugButtons.style.display = 'block';
    }
  }
}

export function updateStudentName(name: string): void {
  const studentNameElement = document.getElementById('student-name');
  if (studentNameElement) {
    studentNameElement.textContent = name;
  }
}

export function updateParentName(name: string): void {
  const parentNameInput = document.getElementById('parent-name') as HTMLInputElement;
  if (parentNameInput) {
    parentNameInput.value = name;
  }
}

export function updateSuccessSummary(studentName: string, parentName: string, relationship: string): void {
  const successSummaryElement = document.getElementById('success-summary');
  if (successSummaryElement) {
    const relationshipText: Record<string, string> = {
      father: '父',
      mother: '母',
      grandfather: '祖父',
      grandmother: '祖母',
      other: 'その他',
    };

    const relationshipLabel = relationshipText[relationship] || relationship;
    successSummaryElement.innerHTML = `
      お子様: ${studentName}<br>
      保護者: ${parentName} (${relationshipLabel})
    `;
  }
}
