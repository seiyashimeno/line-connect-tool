export interface LiffProfile {
  userId: string;
  displayName: string;
  pictureUrl?: string;
  statusMessage?: string;
}

export interface LiffContext {
  type: string;
  userId: string;
  roomId?: string;
  groupId?: string;
  utouId?: string;
}
