export interface User {
  createdAt: Date
  email: string
  hashedPassword: string
  hashedRefreshToken: null | string
  id: string
  lastLoggedInAt: Date | null
  updatedAt: Date
}

export type ProtectedUser = Omit<User, "hashedPassword" | "hashedRefreshToken">;


//  ================ Command For Usecase ================
export interface RegisterUserCommand {
  email: string
  password: string
}