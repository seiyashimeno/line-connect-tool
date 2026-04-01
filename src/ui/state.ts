import type { VerifyCodeResponse } from '../types/api';

interface State {
  studentData: VerifyCodeResponse | null;
  registrationCode: string | null;
  lineUserId: string | null;
  lineDisplayName: string | null;
}

const state: State = {
  studentData: null,
  registrationCode: null,
  lineUserId: null,
  lineDisplayName: null,
};

export function getState(): State {
  return { ...state };
}

export function setState(updates: Partial<State>): void {
  Object.assign(state, updates);
}

export function getStudentData(): VerifyCodeResponse | null {
  return state.studentData;
}

export function setStudentData(data: VerifyCodeResponse | null): void {
  state.studentData = data;
}

export function getRegistrationCode(): string | null {
  return state.registrationCode;
}

export function setRegistrationCode(code: string | null): void {
  state.registrationCode = code;
}

export function getLineUserId(): string | null {
  return state.lineUserId;
}

export function setLineUserId(userId: string | null): void {
  state.lineUserId = userId;
}

export function getLineDisplayName(): string | null {
  return state.lineDisplayName;
}

export function setLineDisplayName(name: string | null): void {
  state.lineDisplayName = name;
}
