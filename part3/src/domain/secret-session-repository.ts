import { SecretSession } from "./secret-session";


export interface SecretSessionRepository {

  createSession: (session: SecretSession) => Promise<SecretSession>;
  findSessionById: (
    id: SecretSession['id'],
    purpose: SecretSession['purpose']
  ) => Promise<SecretSession | null>;
  markUsedSession: (id: SecretSession['id']) => Promise<SecretSession | null>;
  findAllUserSessions: (userId: string) => Promise<SecretSession[]>;
}