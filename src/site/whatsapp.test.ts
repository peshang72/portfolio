import { describe, expect, it } from "vitest";
import { whatsappChatUrl, whatsappGreeting } from "./whatsapp";

describe("a WhatsApp chat link", () => {
  it("opens a chat with the number as digits only, the greeting filled in", () => {
    expect(whatsappChatUrl("+964 (750) 000-0000", "Hi Peshang, I found your portfolio & want to talk.")).toBe(
      "https://wa.me/9647500000000?text=Hi%20Peshang%2C%20I%20found%20your%20portfolio%20%26%20want%20to%20talk.",
    );
  });

  it("drops the 00 some write for + before the country code", () => {
    expect(whatsappChatUrl("00964 750 000 0000", "Hi")).toBe("https://wa.me/9647500000000?text=Hi");
  });
});

describe("the WhatsApp greeting", () => {
  it("greets the Owner by first name", () => {
    expect(whatsappGreeting(" Peshang Pshtiwan ")).toBe(
      "Hi Peshang, I found your portfolio and would like to get in touch.",
    );
  });
});
