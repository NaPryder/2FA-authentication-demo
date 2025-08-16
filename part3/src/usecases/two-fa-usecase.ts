import { SecretSession, SessionPurpose } from "../domain/secret-session";
import { SecretSessionRepository } from "../domain/secret-session-repository";
import { ProviderType, Setup2FaDeviceCommand, User2FaProvider } from "../domain/user-2fa";
import { User2FaRepository } from "../domain/user-2fa-repository";
import crypto from "crypto";


export class TwoFaUseCase {
  constructor(
    private user2FaRepository: User2FaRepository,
    private sessionRepository: SecretSessionRepository,
  ) { }


  private generateSecretKey(length: number = 20): string {
    // Changable algorithm

    const buffer = crypto.randomBytes(length);

    // Convert to Base32 
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    let bits = "";
    let secret = "";

    for (let i = 0; i < buffer.length; i++) {
      bits += buffer[i].toString(2).padStart(8, "0");
    }

    for (let i = 0; i + 5 <= bits.length; i += 5) {
      const chunk = bits.substring(i, i + 5);
      secret += alphabet[parseInt(chunk, 2)];
    }

    return secret;
  }


  async getUser2FaProvider(
    userId: string,
    providerType: ProviderType
  ) {
    const user2FaProviders = await this.user2FaRepository.findUser2FaProviders(userId)

    return user2FaProviders
      .find(p => p.providerType === providerType && p.isActive) ?? null;
  }

  async setup2FaDevice(
    command: Setup2FaDeviceCommand
  ) {


    // Find provider
    if (await this.getUser2FaProvider(command.userId, command.providerType)) {
      throw new Error("2FA provider already exists");
    }

    // Generate Secret Key (TOTP)
    const secretKey = this.generateSecretKey();


    // Create 2FA Provider
    const user2faProvider = await this.user2FaRepository.create({
      id: crypto.randomUUID(),
      userId: command.userId,
      providerName: command.providerName,
      providerType: command.providerType,
      secretKey,
      isActive: true,
      created_at: new Date(),
      updated_at: new Date()
    });

    // Create Session, use secretToken = secretKey for verify
    const session = await this.sessionRepository.createSession({
      id: crypto.randomUUID(),
      userId: command.userId,
      providerId: user2faProvider.id,
      purpose: SessionPurpose.SETUP_DEVICE,
      secretToken: secretKey,
      createdAt: new Date(),
      expiredAt: new Date(),
      usedAt: null,
    });

    return {
      secretKey, // for display and set up 3rd party provider (e.g. Google Authenticator)
      // can use qr code picture
      purpose: session.purpose,
      refId: session.id,
      exp: session.expiredAt
    }
  }

  // async findUser2FaProviders(userId: string): Promise<User2FaProvider[]> {
  //   return this.user2FaRepository.findUser2FaProviders(userId);
  // }


  //  ====== test only
  async getAll2FaProviders(userId: string) {
    const providers = await this.user2FaRepository.findUser2FaProviders(userId);
    return {
      providers,
      userId,
    }
  }

  async getSecretSession(userId: string) {
    const sessions = await this.sessionRepository.findAllUserSessions(userId);
    return {
      sessions,
      userId,
    }
  }
}