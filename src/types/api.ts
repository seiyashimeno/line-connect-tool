export interface VerifyCodeRequest {
  code: string;
}

export interface VerifyCodeResponse {
  student_name: string;
  student_id: string;
  store_id: string;
  error?: string;
}

export interface LinkParentRequest {
  line_user_id: string;
  confirmation_code: string;
  parent_name: string;
  relationship: 'father' | 'mother' | 'grandfather' | 'grandmother' | 'other';
}

export interface LinkParentResponse {
  success: boolean;
  message?: string;
  error?: string;
  student_name?: string;
}
