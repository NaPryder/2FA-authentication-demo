import { omit } from "radash";
import { ProtectedUser, User } from "../../domain/user";
import { UserRepository } from "../../domain/user-repository";



export class InMemoryUserRepository implements UserRepository {

  private mapUsersById = new Map<string, User>();
  private mapUserIdByEmail = new Map<string, string>(); // key = email, value = userId


  toProtectedUser(user: User): ProtectedUser {
    return omit(user, ["hashedPassword", "hashedRefreshToken"]);
  }
  async findAll(): Promise<User[]> {
    return Array.from(this.mapUsersById.values());
  }

  async create(user: User): Promise<ProtectedUser> {
    if (await this.findByEmail(user.email)) {
      throw new Error("User already exists");
    }

    // Save user
    this.mapUserIdByEmail.set(user.email, user.id);
    this.mapUsersById.set(user.id, user)

    return this.toProtectedUser(user)
  }

  async findById(id: string): Promise<User | null> {
    return this.mapUsersById.get(id) ?? null
  }


  async findByEmail(email: string): Promise<User | null> {
    const userId = this.mapUserIdByEmail.get(email)
    if (!userId) return null
    return this.mapUsersById.get(userId) ?? null
  }


  async update(user: User): Promise<ProtectedUser> {
    if (!this.mapUsersById.has(user.id)) {
      throw new Error("User not found");
    }
    this.mapUsersById.set(user.id, { ...user, updatedAt: new Date() });

    const updatedUser = this.mapUsersById.get(user.id)!;

    return this.toProtectedUser(updatedUser)
  }
}
