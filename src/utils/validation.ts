export function validateParentName(name: string): { valid: boolean; error?: string } {
  const trimmed = name.trim();

  if (!trimmed) {
    return { valid: false, error: '保護者様のお名前を入力してください。' };
  }

  if (trimmed.length > 100) {
    return { valid: false, error: '保護者様のお名前は100文字以内で入力してください。' };
  }

  return { valid: true };
}

export function validateRelationship(relationship: string): { valid: boolean; error?: string } {
  const validRelationships = ['father', 'mother', 'grandfather', 'grandmother', 'other'];

  if (!relationship) {
    return { valid: false, error: '続柄を選択してください。' };
  }

  if (!validRelationships.includes(relationship)) {
    return { valid: false, error: '無効な続柄が選択されました。' };
  }

  return { valid: true };
}

export function validateConfirmationCode(code: string): { valid: boolean; error?: string } {
  if (!code) {
    return { valid: false, error: '無効なアクセスです。教室から配布されたQRコードをもう一度読み込んでください。' };
  }

  return { valid: true };
}
