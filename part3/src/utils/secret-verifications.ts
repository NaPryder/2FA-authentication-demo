import crypto from "crypto";

function base32ToBuffer(base32: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (let char of base32?.replace(/=+$/, "")) {
    const val = alphabet.indexOf(char.toUpperCase());
    if (val === -1) throw new Error("Invalid base32 character.");
    bits += val.toString(2).padStart(5, "0");
  }
  const bytes = bits.match(/.{1,8}/g)?.map(b => parseInt(b.padEnd(8, "0"), 2)) || [];
  return Buffer.from(bytes);
}

export function generateTOTP(secret: string, timeStep: number = 30, digits: number = 6): string {
  const counter = Math.floor(Date.now() / 1000 / timeStep);
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64BE(BigInt(counter));

  const key = base32ToBuffer(secret);
  const hmac = crypto.createHmac("sha1", key).update(buffer).digest();

  const offset = hmac[hmac.length - 1] & 0xf;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  return (code % 10 ** digits).toString().padStart(digits, "0");
}

export function verifyTOTP(secret: string, token: string, window: number = 1): boolean {
  const timeStep = 30;
  for (let errorWindow = -window; errorWindow <= window; errorWindow++) {
    const counter = Math.floor(Date.now() / 1000 / timeStep) + errorWindow;
    const buffer = Buffer.alloc(8);
    buffer.writeBigUInt64BE(BigInt(counter));

    const key = base32ToBuffer(secret);
    const hmac = crypto.createHmac("sha1", key).update(buffer).digest();

    const offset = hmac[hmac.length - 1] & 0xf;
    const code =
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff);

    const otp = (code % 1_000_000).toString().padStart(6, "0");

    if (otp === token) return true;
  }
  return false;
}

export function generateSecretKey(length: number = 20): string {
  // Changable algorithm

  const buffer = crypto.randomBytes(length);

  // Convert to Base32 
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  let secret = "";

  for (let i = 0; i < buffer.length; i++) {
    bits += buffer[i].toString(2).padStart(8, "0");
  }

  for (let i = 0; i + 5 <= bits.length; i += 5) {
    const chunk = bits.substring(i, i + 5);
    secret += alphabet[parseInt(chunk, 2)];
  }

  return secret;
}
