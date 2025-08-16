import { ProtectedUser, User } from "./user";


export interface UserRepository {
  findAll(): Promise<User[]>;
  create(user: User): Promise<ProtectedUser>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  update(user: User): Promise<ProtectedUser>;
}