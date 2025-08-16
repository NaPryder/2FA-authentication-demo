import { SecretSession } from "../../domain/secret-session";
import { SecretSessionRepository } from "../../domain/secret-session-repository";

export class InMemorySecretSessionRepository implements SecretSessionRepository {

  private mapSessionsById = new Map<string, SecretSession>();


  async createSession(session: SecretSession): Promise<SecretSession> {
    this.mapSessionsById.set(
      String(session.id),
      session
    );
    return session;
  }

  async findSessionById(id: SecretSession["id"], purpose: SecretSession["purpose"]): Promise<SecretSession | null> {
    const session = this.mapSessionsById.get(String(id));
    return session ?? null
  }

  async markUsedSession(id: SecretSession["id"]): Promise<SecretSession | null> {

    const session = this.mapSessionsById.get(String(id));
    if (!session) return null

    session.usedAt = new Date();
    this.mapSessionsById.set(String(id), session);
    return session
  }

  async findAllUserSessions(userId: string): Promise<SecretSession[]> {
    const sessions = this.mapSessionsById.values();
    return Array.from(sessions)
      .filter(session => session.userId === userId);
  }
}
