import { User2FaProvider } from "../../domain/user-2fa";
import { User2FaRepository } from "../../domain/user-2fa-repository";


export class InMemoryUser2FaRepository implements User2FaRepository {
  private mapUser2FAById = new Map<string, User2FaProvider>(); // key=provider id, value= User2FA provider

  async create(user2fa: User2FaProvider): Promise<User2FaProvider> {
    this.mapUser2FAById.set(user2fa.id, user2fa);
    return user2fa;
  }

  async findUser2FaProviders(userId: string): Promise<User2FaProvider[]> {
    // Look up the user2FA entries for the given userId
    const user2FA = Array.from(this.mapUser2FAById.values())
      .filter(
        item => item.userId === userId
      )
    return user2FA
  }

  async enable2FaProvider(userId: string, providerId: string): Promise<User2FaProvider> {

    const provider = this.mapUser2FAById.get(providerId);
    if (!provider) {
      throw new Error("2FA provider not found");
    }

    provider.isActive = true;
    provider.updated_at = new Date();
    this.mapUser2FAById.set(provider.id, provider);
    return provider;
  }

}