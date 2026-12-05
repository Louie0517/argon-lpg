import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";


const SALT_BYTES = 16;
const HASH_BYTES = 64;

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, HASH_BYTES, (error, key) => {
      if (error) return reject(error);
      resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES).toString("hex");
  const key = await deriveKey(password, salt);
  return `${salt}:${key.toString("base64")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const [salt, encodedKey, extra] = storedHash.split(":");
  if (!salt || !encodedKey || extra !== undefined) return false;

  const expectedKey = Buffer.from(encodedKey, "base64");
  if (expectedKey.length !== HASH_BYTES) return false;

  const actualKey = await deriveKey(password, salt);
  return timingSafeEqual(actualKey, expectedKey);
}