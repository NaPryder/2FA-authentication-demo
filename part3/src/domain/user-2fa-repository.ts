import { User2FaProvider } from "./user-2fa";



export interface User2FaRepository {

  create(user2fa: User2FaProvider): Promise<User2FaProvider>
  findUser2FaProviders(userId: string): Promise<User2FaProvider[]>
  enable2FaProvider(userId: string, providerId: string): Promise<User2FaProvider>
}