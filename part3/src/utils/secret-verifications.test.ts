import { generateSecretKey, generateTOTP, verifyTOTP } from "./secret-verifications"

describe('generateTOTP', () => {


  it('generata otp 6 digits', () => {
    const secret = "JBSWY3DPEHPK3PXP"
    const otp = generateTOTP(secret)
    expect(otp).toHaveLength(6)
  })

})


describe("verifyTOTP", () => {

  const secret = "JBSWY3DPEHPK3PXP"

  it('should verify correct OTP', () => {
    const otp = generateTOTP(secret)
    const valid = verifyTOTP(secret, otp)
    expect(valid).toBe(true)
  })

  it('should verify incorrect OTP', () => {
    const otp = generateTOTP("4EEASDF") // never correct
    const valid = verifyTOTP(secret, otp)
    expect(valid).toBe(false)
  })

})


describe('generateSecretKey', () => {

  it('should generate a base32 secret key', () => {
    const secret = generateSecretKey();
    expect(secret).toHaveLength(32);
  })

})

