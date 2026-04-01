import { postJson } from './client';
import type { VerifyCodeRequest, VerifyCodeResponse } from '../types/api';

export async function verifyCode(code: string): Promise<VerifyCodeResponse> {
  const request: VerifyCodeRequest = { code };
  return postJson<VerifyCodeResponse>('/liff-verify-code', request);
}
