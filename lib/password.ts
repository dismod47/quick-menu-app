// Browser-compatible secure random number generator
function getRandomInt(max: number): number {
  if (typeof window !== 'undefined' && window.crypto) {
    // Browser environment - use Web Crypto API
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return array[0] % max;
  } else {
    // Node.js environment - use crypto module
    const crypto = require('crypto');
    return crypto.randomInt(max);
  }
}

export function generateSecurePassword(length: number = 12): string {
  const lowercase = 'abcdefghjkmnpqrstuvwxyz'; // Removed i, l, o
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Removed I, O
  const numbers = '23456789'; // Removed 0, 1
  const symbols = '!@#$%^&*-_+=';

  const allChars = lowercase + uppercase + numbers + symbols;

  // Ensure at least one of each type
  let password = '';
  password += lowercase[getRandomInt(lowercase.length)];
  password += uppercase[getRandomInt(uppercase.length)];
  password += numbers[getRandomInt(numbers.length)];
  password += symbols[getRandomInt(symbols.length)];

  // Fill remaining length with random characters
  for (let i = password.length; i < length; i++) {
    password += allChars[getRandomInt(allChars.length)];
  }

  // Shuffle the password
  return password.split('').sort(() => getRandomInt(3) - 1).join('');
}

export function isPasswordStrong(password: string): boolean {
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*\-_+=]/.test(password);
  const isLongEnough = password.length >= 12;

  return hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar && isLongEnough;
}
