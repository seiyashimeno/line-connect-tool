import { postJson } from './client';
import type { LinkParentRequest, LinkParentResponse } from '../types/api';

export async function registerParent(
  lineUserId: string,
  confirmationCode: string,
  parentName: string,
  relationship: 'father' | 'mother' | 'grandfather' | 'grandmother' | 'other'
): Promise<LinkParentResponse> {
  const request: LinkParentRequest = {
    line_user_id: lineUserId,
    confirmation_code: confirmationCode,
    parent_name: parentName,
    relationship,
  };

  return postJson<LinkParentResponse>('/line-link-parent', request);
}
