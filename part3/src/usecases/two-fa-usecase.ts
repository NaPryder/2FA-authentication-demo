import { SecretSession, SessionPurpose } from "../domain/secret-session";
import { SecretSessionRepository } from "../domain/secret-session-repository";
import { ProviderType, Setup2FaProviderCommand, User2FaProvider, VerifyOTPCommand } from "../domain/user-2fa";
import { User2FaRepository } from "../domain/user-2fa-repository";
import crypto from "crypto";
import { generateSecretKey, generateTOTP, verifyTOTP } from "../utils/secret-verifications";


export class TwoFaUseCase {
  constructor(
    private user2FaRepository: User2FaRepository,
    private sessionRepository: SecretSessionRepository,
  ) { }


  async getUser2FaProvider(
    userId: string,
    providerType: ProviderType
  ) {
    const user2FaProviders = await this.user2FaRepository.findUser2FaProviders(userId)

    return user2FaProviders
      ?.find(p => p.providerType === providerType && p.isActive)
      ?? null;
  }

  async setup2FaProvider(
    command: Setup2FaProviderCommand
  ) {

    // Find provider
    if (await this.getUser2FaProvider(command.userId, command.providerType)) {
      throw new Error("2FA provider already exists");
    }

    // Generate Secret Key (TOTP)
    const secretKey = generateSecretKey();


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

  async verifyOtp(command: VerifyOTPCommand) {
    const { userId, refId, purpose, otp } = command;

    // Get session
    const session = await this.sessionRepository.findSessionById(refId, purpose);
    if (!session) {
      throw new Error("Session not found");
    }

    const providers = await this.user2FaRepository.findUser2FaProviders(userId)
    const provider = providers?.find(p => p.id === session.providerId) ?? null
    if (!provider) {
      throw new Error("2FA provider not found");
    }

    // Verify OTP with provider secret key
    const valid = verifyTOTP(provider.secretKey, otp); // diff +- 30 seconds
    if (!valid) {
      throw new Error("Invalid OTP");
    }

    // Mark used session
    const updatedSession = await this.sessionRepository.markUsedSession(session.id);

    switch (session.purpose) {
      case SessionPurpose.SETUP_DEVICE:
        // Enable user 2FA provider
        await this.user2FaRepository.enable2FaProvider(userId, session.providerId);
        break;
      case SessionPurpose.LOGIN:
        // Handle verify device
        break;
      case SessionPurpose.FORGET_PASSWORD:
        // Handle forget password
        break;
    }

    return {
      ...session,
      usedAt: updatedSession?.usedAt,
    }
  }

  //  ====== test only

  async getOtp(secretToken: string) {
    // for bypass 3rd party provider
    const otp = generateTOTP(secretToken);
    return {
      otp
    }
  }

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