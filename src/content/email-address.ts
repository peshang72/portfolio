const emailAddress = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Whether a value looks like an email address: something@domain.tld, no spaces. */
export function isEmailAddress(value: string): boolean {
  return emailAddress.test(value);
}
