export function getFriendlyErrorMessage(error: Error | unknown): string {
  const errorStr = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();

  if (errorStr.includes('liff') || errorStr.includes('init')) {
    return 'LINEアプリで開いてください。<br>ブラウザからは利用できません。';
  }

  if (
    errorStr.includes('network') ||
    errorStr.includes('fetch') ||
    errorStr.includes('timeout') ||
    errorStr.includes('communication')
  ) {
    return '通信エラーが発生しました。<br>電波の良い環境で再度お試しください。';
  }

  return 'エラーが発生しました。<br>お手数ですが、もう一度お試しください。';
}
