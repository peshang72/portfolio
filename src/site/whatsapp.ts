/**
 * A link that opens a WhatsApp chat with this number, in the app or on the
 * web, with `greeting` already typed for the Visitor to send. WhatsApp wants
 * the number as digits only, country code first, so a leading 00 (another
 * way to write +) goes too.
 */
export function whatsappChatUrl(number: string, greeting: string): string {
  const digits = number.replace(/\D/g, "").replace(/^00/, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(greeting)}`;
}

/** What a Visitor's WhatsApp chat starts with, addressed to the Owner by first name. */
export function whatsappGreeting(ownerName: string): string {
  const firstName = ownerName.trim().split(/\s+/)[0];
  return `Hi ${firstName}, I found your portfolio and would like to get in touch.`;
}
