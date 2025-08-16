
export enum ProviderType {
  TOTP = "TOTP",
  SMS = "SMS"
}

export interface User2FaProvider {
  id: string // uuid
  userId: string
  providerName: string
  providerType: ProviderType
  secretKey: string
  isActive: boolean
  created_at: Date
  updated_at: Date
}


// ================ Command For Setup 2FA Device Use Case ================

export interface Setup2FaDeviceCommand {
  userId: string
  providerName: string
  providerType: ProviderType
}