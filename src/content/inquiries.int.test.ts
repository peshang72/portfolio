import { describe, expect, it } from "vitest";
import { testDb } from "@/db/testing";
import type { InquiryInput } from "./content";
import { inquiriesPerHour } from "./inquiries";
import { maxMessageLength } from "./inquiry-validation";
import { seedContent } from "./seed";
import { asVisitor, failingMailSender, recordingMailSender } from "./test-content";

/** An Inquiry as a Visitor fills in the form; tests override what they are about. */
const input = (overrides: Partial<InquiryInput> = {}): InquiryInput => ({
  name: "Dana Recruiter",
  email: "dana@example.com",
  message: "We'd love to talk about a role on our team.",
  honeypot: "",
  ...overrides,
});

/** Where the Visitor is sending from, as the rate limit tells Visitors apart. */
const visitor = "203.0.113.7";

describe("submitting a valid Inquiry", () => {
  it("emails the Owner, with replies going to the Visitor", async () => {
    await seedContent(testDb);
    const mailSender = recordingMailSender();

    expect(await asVisitor({ mailSender }).submitInquiry(input(), visitor)).toEqual({ status: "sent" });

    expect(mailSender.sent).toEqual([
      {
        to: "hello@example.com",
        replyTo: "dana@example.com",
        subject: expect.stringContaining("Dana Recruiter"),
        text: expect.stringContaining("We'd love to talk about a role on our team."),
      },
    ]);
  });

  it("is trimmed before it is sent", async () => {
    await seedContent(testDb);
    const mailSender = recordingMailSender();

    await asVisitor({ mailSender }).submitInquiry(
      input({ name: "  Dana ", email: " dana@example.com ", message: "\n Hello. \n" }),
      visitor,
    );

    expect(mailSender.sent).toMatchObject([{ replyTo: "dana@example.com", subject: "Inquiry from Dana" }]);
    expect(mailSender.sent[0].text).toMatch(/^Hello\.\n/);
  });
});

describe("an Inquiry with the hidden honeypot filled in, as only a bot would", () => {
  it("sends nothing, and looks sent so the bot learns nothing", async () => {
    await seedContent(testDb);
    const mailSender = recordingMailSender();

    expect(await asVisitor({ mailSender }).submitInquiry(input({ honeypot: "https://spam.example" }), visitor)).toEqual({
      status: "sent",
    });
    expect(mailSender.sent).toEqual([]);
  });
});

describe("the rate limit", () => {
  /** Submits valid Inquiries from one sender, failing the test if any is not sent. */
  async function sentFrom(from: string, count: number) {
    for (let i = 0; i < count; i++) {
      expect(await asVisitor().submitInquiry(input(), from)).toEqual({ status: "sent" });
    }
  }

  it(`refuses an Inquiry over ${inquiriesPerHour} an hour from one Visitor, and sends nothing`, async () => {
    await seedContent(testDb);
    await sentFrom(visitor, inquiriesPerHour);
    const mailSender = recordingMailSender();

    expect(await asVisitor({ mailSender }).submitInquiry(input(), visitor)).toEqual({ status: "rate-limited" });
    expect(mailSender.sent).toEqual([]);
  });

  it("is counted for each Visitor apart", async () => {
    await seedContent(testDb);
    await sentFrom(visitor, inquiriesPerHour);

    await sentFrom("198.51.100.20", 1);
  });

  it("does not count Inquiries refused as invalid, so fixing a typo never uses one up", async () => {
    await seedContent(testDb);
    for (let i = 0; i < inquiriesPerHour; i++) await asVisitor().submitInquiry(input({ email: "dana" }), visitor);

    await sentFrom(visitor, inquiriesPerHour);
  });
});

describe("an Inquiry the mail service will not take", () => {
  it("is reported as not sent, so the Visitor can try again", async () => {
    await seedContent(testDb);

    expect(await asVisitor({ mailSender: failingMailSender() }).submitInquiry(input(), visitor)).toEqual({
      status: "failed",
    });
  });

  it("does not count against the rate limit", async () => {
    await seedContent(testDb);
    for (let i = 0; i < inquiriesPerHour; i++) {
      await asVisitor({ mailSender: failingMailSender() }).submitInquiry(input(), visitor);
    }

    expect(await asVisitor().submitInquiry(input(), visitor)).toEqual({ status: "sent" });
  });
});

describe("an invalid Inquiry", () => {
  it("explains every invalid field, and sends nothing", async () => {
    await seedContent(testDb);
    const mailSender = recordingMailSender();

    expect(await asVisitor({ mailSender }).submitInquiry(input({ name: " ", email: "dana", message: "" }), visitor)).toEqual({
      status: "invalid",
      errors: { name: expect.any(String), email: expect.any(String), message: expect.any(String) },
    });
    expect(mailSender.sent).toEqual([]);
  });

  it("refuses a message too long to read, and a name with a line break", async () => {
    await seedContent(testDb);

    expect(
      await asVisitor().submitInquiry(input({ name: "Dana\nBcc: x@example.com", message: "a".repeat(maxMessageLength + 1) }), visitor),
    ).toEqual({ status: "invalid", errors: { name: expect.any(String), message: expect.any(String) } });
  });
});
