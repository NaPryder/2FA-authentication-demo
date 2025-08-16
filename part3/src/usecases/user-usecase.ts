import { RegisterUserCommand, User } from "../domain/user";
import { UserRepository } from "../domain/user-repository";
import { hashPassword } from "../utils/password";


export class UserUsecase {

  constructor(
    private readonly repository: UserRepository,
  ) { }


  // Use for check saved users 
  async getUsers() {
    return this.repository.findAll();
  }

  // Use for check saved user
  async getUser(id: string) {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new Error("User not found");
    }
    return user;
  }

  async register(command: RegisterUserCommand) {
    const existingUser = await this.repository.findByEmail(command.email);
    if (existingUser) {
      throw new Error("User already exists");
    }

    const user: User = {
      id: crypto.randomUUID(),
      email: command.email,
      hashedPassword: hashPassword(command.password),
      hashedRefreshToken: null,
      createdAt: new Date(),
      lastLoggedInAt: null,
      updatedAt: new Date(),
    };

    return this.repository.create(user);
  }

  async enable2FA(userId: string) {
    const user = await this.repository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // user.is2FAEnabled = true;
    // await this.repository.update(user);
  }
}
