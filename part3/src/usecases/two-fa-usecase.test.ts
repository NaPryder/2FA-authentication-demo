import { faker } from "@faker-js/faker";
import { ProviderType, Setup2FaProviderCommand, User2FaProvider, VerifyOTPCommand } from "../domain/user-2fa";
import { mock } from "jest-mock-extended";
import { User2FaRepository } from "../domain/user-2fa-repository";
import { SecretSessionRepository } from "../domain/secret-session-repository";
import { TwoFaUseCase } from "./two-fa-usecase";
import { SecretSession, SessionPurpose } from "../domain/secret-session";
import { clone } from "radash";

// import { generateSecretKey, generateTOTP, verifyTOTP } from "../utils/secret-verifications";
import * as secretUtils from "../utils/secret-verifications";

jest.mock("../utils/secret-verifications");


describe('2FA Use Case', () => {

  const user2FaRepository = mock<User2FaRepository>();
  const secretRepository = mock<SecretSessionRepository>();
  let spyVerifyOTP: jest.SpyInstance;
  let spyGenerateTOTP: jest.SpyInstance;
  let spyOnGenerateSecretKey: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    spyVerifyOTP = jest.spyOn(secretUtils, 'verifyTOTP');
    spyGenerateTOTP = jest.spyOn(secretUtils, 'generateTOTP');
    // spyOnGenerateSecretKey = jest.spyOn(secretUtils, 'generateSecretKey');
    spyVerifyOTP.mockClear();
  })

  describe('Setup 2FA provider', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('fail setup 2FA provider if provider already exists', async () => {

      const command: Setup2FaProviderCommand = {
        userId: faker.string.uuid(),
        providerName: faker.internet.domainName(),
        providerType: faker.helpers.arrayElement([ProviderType.TOTP, ProviderType.SMS])
      }

      const existedProvider: User2FaProvider = {
        id: faker.string.uuid(),
        userId: command.userId,
        providerName: command.providerName,
        providerType: command.providerType,
        secretKey: faker.string.uuid(),
        isActive: true,
        created_at: new Date(),
        updated_at: new Date()
      }

      // mock repository
      user2FaRepository.findUser2FaProviders.mockResolvedValue([existedProvider])

      const usecase = new TwoFaUseCase(user2FaRepository, secretRepository)

      await expect(usecase.setup2FaProvider(command)).rejects.toThrow(
        new Error("2FA provider already exists")
      );
      expect(user2FaRepository.create).not.toHaveBeenCalled();
      expect(secretRepository.createSession).not.toHaveBeenCalled();
    });


    it('success create 2FA provider and session', async () => {
      const command: Setup2FaProviderCommand = {
        userId: faker.string.uuid(),
        providerName: faker.internet.domainName(),
        providerType: faker.helpers.arrayElement([ProviderType.TOTP, ProviderType.SMS])
      }
      const secretKey = secretUtils.generateSecretKey();

      const expectedProvider: User2FaProvider = {
        id: faker.string.uuid(),
        userId: command.userId,
        providerName: command.providerName,
        providerType: command.providerType,
        secretKey: secretKey,
        isActive: true,
        created_at: new Date(),
        updated_at: new Date()
      }

      const expectedSession: SecretSession = {
        id: faker.string.uuid(),
        userId: command.userId,
        providerId: expectedProvider.id,
        purpose: SessionPurpose.SETUP_DEVICE,
        secretToken: secretKey,
        createdAt: new Date(),
        expiredAt: new Date(),
        usedAt: null
      }

      // mock
      user2FaRepository.findUser2FaProviders.mockResolvedValue([]) // no provider existed
      user2FaRepository.create.mockResolvedValue(expectedProvider)
      secretRepository.createSession.mockResolvedValue(expectedSession)

      const usecase = new TwoFaUseCase(user2FaRepository, secretRepository)

      const result = await usecase.setup2FaProvider(command)

      expect(result).toEqual({
        secretKey: secretKey,
        purpose: expectedSession.purpose,
        refId: expectedSession.id,
        exp: expectedSession.expiredAt
      })
    })
  })

  describe('Verify OTP', () => {



    beforeEach(() => {
      jest.clearAllMocks();

    });

    it('fail to verify OTP if session not exists', async () => {
      const command: VerifyOTPCommand = {
        userId: faker.string.uuid(),
        refId: faker.string.uuid(),
        purpose: SessionPurpose.SETUP_DEVICE,
        otp: faker.string.numeric(6)
      }
      // mock repository
      secretRepository.findSessionById.mockResolvedValue(null);

      const usecase = new TwoFaUseCase(user2FaRepository, secretRepository);
      await expect(usecase.verifyOtp(command)).rejects.toThrow(
        new Error("Session not found")
      )
      expect(secretRepository.findSessionById).toHaveBeenCalledWith(command.refId, command.purpose);
      expect(user2FaRepository.findUser2FaProviders).not.toHaveBeenCalled();
    })


    it('fail to verify OTP if provider not exists', async () => {
      const command: VerifyOTPCommand = {
        userId: faker.string.uuid(),
        refId: faker.string.uuid(),
        purpose: SessionPurpose.SETUP_DEVICE,
        otp: faker.string.numeric(6)
      }
      const expectedSession: SecretSession = {
        id: command.refId,
        userId: command.userId,
        providerId: faker.string.uuid(),
        purpose: command.purpose,
        secretToken: faker.string.uuid(),
        createdAt: new Date(),
        expiredAt: new Date(),
        usedAt: null
      }
      // mock repository
      secretRepository.findSessionById.mockResolvedValue(expectedSession);
      user2FaRepository.findUser2FaProviders.mockResolvedValue([]);

      const usecase = new TwoFaUseCase(user2FaRepository, secretRepository);
      await expect(usecase.verifyOtp(command)).rejects.toThrow(
        new Error("2FA provider not found")
      )
      expect(secretRepository.findSessionById).toHaveBeenCalledWith(command.refId, command.purpose);
      expect(user2FaRepository.findUser2FaProviders).toHaveBeenCalledWith(command.userId);
    })


    it('fail to verify OTP if invalid OTP', async () => {
      const command: VerifyOTPCommand = {
        userId: faker.string.uuid(),
        refId: faker.string.uuid(),
        purpose: SessionPurpose.SETUP_DEVICE,
        otp: faker.string.numeric(6)
      }
      const secretKey = secretUtils.generateSecretKey()
      const expectedSession: SecretSession = {
        id: command.refId,
        userId: command.userId,
        providerId: faker.string.uuid(),
        purpose: command.purpose,
        secretToken: secretKey,
        createdAt: new Date(),
        expiredAt: new Date(),
        usedAt: null
      }
      const expectedProvider: User2FaProvider = {
        id: expectedSession.providerId,
        userId: command.userId,
        providerName: faker.internet.domainName(),
        providerType: faker.helpers.arrayElement([ProviderType.TOTP, ProviderType.SMS]),
        secretKey,
        isActive: true,
        created_at: new Date(),
        updated_at: new Date()
      }
      // mock repository
      secretRepository.findSessionById.mockResolvedValue(expectedSession);
      user2FaRepository.findUser2FaProviders.mockResolvedValue([expectedProvider]);

      spyVerifyOTP.mockImplementation(() => false); // OTP verification will fail

      const usecase = new TwoFaUseCase(user2FaRepository, secretRepository);
      await expect(usecase.verifyOtp(command)).rejects.toThrow(
        new Error("Invalid OTP")
      )
      expect(secretRepository.findSessionById).toHaveBeenCalledWith(command.refId, command.purpose);
      expect(user2FaRepository.findUser2FaProviders).toHaveBeenCalledWith(command.userId);
    })


    it('success to verify OTP', async () => {
      const command: VerifyOTPCommand = {
        userId: faker.string.uuid(),
        refId: faker.string.uuid(),
        purpose: SessionPurpose.SETUP_DEVICE,
        otp: faker.string.numeric(6)
      }
      const secretKey = secretUtils.generateSecretKey()
      const initialSession: SecretSession = {
        id: command.refId,
        userId: command.userId,
        providerId: faker.string.uuid(),
        purpose: command.purpose,
        secretToken: secretKey,
        createdAt: new Date(),
        expiredAt: new Date(),
        usedAt: null
      }
      const expectedProvider: User2FaProvider = {
        id: initialSession.providerId,
        userId: command.userId,
        providerName: faker.internet.domainName(),
        providerType: faker.helpers.arrayElement([ProviderType.TOTP, ProviderType.SMS]),
        secretKey,
        isActive: true,
        created_at: new Date(),
        updated_at: new Date()
      }

      const updatedSession = clone(initialSession)
      updatedSession.usedAt = new Date();

      // mock repository
      secretRepository.findSessionById.mockResolvedValue(initialSession);
      user2FaRepository.findUser2FaProviders.mockResolvedValue([expectedProvider]);

      spyVerifyOTP.mockReturnValue(true) // OTP verification will succeed

      secretRepository.markUsedSession.mockResolvedValue(updatedSession);
      user2FaRepository.enable2FaProvider.mockResolvedValue(expectedProvider);

      const usecase = new TwoFaUseCase(user2FaRepository, secretRepository);

      const result = await usecase.verifyOtp(command);

      expect(result.usedAt).not.toEqual(null)
      expect(secretRepository.findSessionById).toHaveBeenCalledWith(command.refId, command.purpose);
      expect(user2FaRepository.findUser2FaProviders).toHaveBeenCalledWith(command.userId);
      expect(secretRepository.markUsedSession).toHaveBeenCalledWith(initialSession.id)
      expect(user2FaRepository.enable2FaProvider).toHaveBeenCalledWith(command.userId, initialSession.providerId)
    })
  })


  describe('Get OTP', () => {

    it('should generate OTP', async () => {
      spyGenerateTOTP.mockReturnValue(faker.string.numeric(6));
      const secret = secretUtils.generateSecretKey()
      const otp = secretUtils.generateTOTP(secret);
      expect(otp).toHaveLength(6);
      expect(otp).toMatch(/^\d{6}$/);
    });
  })

})
