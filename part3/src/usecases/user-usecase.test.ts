import { mock } from 'jest-mock-extended';
import { UserRepository } from '../domain/user-repository';
import { ProtectedUser, RegisterUserCommand, User } from '../domain/user';
import { faker } from '@faker-js/faker'
import { UserUsecase } from './user-usecase';
import { hashPassword } from '../utils/password';
import { omit } from 'radash';



describe('User Usecases', () => {



  describe('Register', () => {

    const mockRepository = mock<UserRepository>();

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('register success', async () => {

      const command: RegisterUserCommand = {
        email: faker.internet.email(),
        password: faker.internet.password()
      }

      const creatingUser: User = {
        id: expect.any(String),
        email: command.email,
        hashedPassword: hashPassword(command.password),
        hashedRefreshToken: null,
        createdAt: expect.any(Date),
        lastLoggedInAt: null,
        updatedAt: expect.any(Date),
      }

      const expectedUser: ProtectedUser = omit(creatingUser, ['hashedPassword', 'hashedRefreshToken']);

      // mock the repository method
      mockRepository.findByEmail.mockResolvedValue(null); // no existed user
      mockRepository.create.mockResolvedValue(expectedUser);

      const usecase = new UserUsecase(mockRepository);
      const result = await usecase.register(command);

      expect(mockRepository.findByEmail).toHaveBeenCalledWith(command.email);
      expect(mockRepository.create).toHaveBeenCalledWith(creatingUser);

      expect(result).not.toHaveProperty("hashedPassword");
      expect(result).not.toHaveProperty("hashedRefreshToken");
      expect(result.email).toBe(expectedUser.email);
      expect(result.createdAt).toBe(expectedUser.createdAt);
      expect(result.lastLoggedInAt).toBe(expectedUser.lastLoggedInAt);
      expect(result.updatedAt).toBe(expectedUser.updatedAt);
    })

    it("register fail, user already exists", async () => {
      const command: RegisterUserCommand = {
        email: faker.internet.email(),
        password: faker.internet.password()
      }

      const creatingUser: User = {
        id: expect.any(String),
        email: command.email,
        hashedPassword: hashPassword(command.password),
        hashedRefreshToken: null,
        createdAt: expect.any(Date),
        lastLoggedInAt: null,
        updatedAt: expect.any(Date),
      };
      // mock the repository method
      mockRepository.findByEmail.mockResolvedValue(creatingUser); // found user

      const usecase = new UserUsecase(mockRepository);
      await expect(usecase.register(command)).rejects.toThrow(
        new Error("User already exists")
      );

      expect(mockRepository.findByEmail).toHaveBeenCalledWith(command.email);
      expect(mockRepository.create).not.toHaveBeenCalled();

    })
  })


})
