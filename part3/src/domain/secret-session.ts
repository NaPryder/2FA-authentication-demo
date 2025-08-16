


export enum SessionPurpose {
  SETUP_DEVICE = 'SETUP_DEVICE',
  LOGIN = 'LOGIN',
  FORGET_PASSWORD = 'FORGET_PASSWORD',
}

export interface SecretSession {
  id: string; // uuid
  userId: string;
  providerId: string;
  purpose: SessionPurpose
  secretToken: string;
  createdAt: Date;
  expiredAt: Date;
  usedAt: Date | null;
}