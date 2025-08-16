import { hashPassword } from "./password"


describe('hashPassword', () => {


  it('hashed password should not same as raw password', () => {

    const rawPassword = "raw-password1234"

    const hashed = hashPassword(rawPassword)

    expect(hashed).not.toBe(rawPassword)
    expect(typeof hashed).toBe("string")
    expect(hashed.length).toBeGreaterThan(rawPassword.length)
  })

  it('hashed password should be consistent', () => {

    const rawPassword = "raw-password1234"

    const hashed1 = hashPassword(rawPassword)
    const hashed2 = hashPassword(rawPassword)

    expect(hashed1).toBe(hashed2)
  })

  it('empty password should return a hashed value', () => {

    const rawPassword = ""

    const hashed = hashPassword(rawPassword)

    expect(hashed).not.toBe(rawPassword)
    expect(typeof hashed).toBe("string")
    expect(hashed.length).toBeGreaterThan(rawPassword.length)
  })
})

