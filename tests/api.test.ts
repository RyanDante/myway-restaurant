import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeDb } from "./fake-db";

const { sendMail, pending, revalidatePath, holder } = vi.hoisted(() => ({
  sendMail: vi.fn(),
  pending: [] as unknown[],
  revalidatePath: vi.fn(),
  holder: { db: null as unknown },
}));

vi.mock("nodemailer", () => ({ default: { createTransport: () => ({ sendMail }) } }));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  after: (task: () => unknown) => pending.push(task()),
}));
vi.mock("@/lib/firebase", () => ({
  get db() {
    return holder.db;
  },
}));

const bookings = await import("@/app/api/reservations/route");
const booking = await import("@/app/api/reservations/[id]/route");
const contact = await import("@/app/api/contact/route");
const settings = await import("@/app/api/admin/settings/route");

const db = createFakeDb();
let visitor = 0;

beforeEach(() => {
  db.reset();
  holder.db = db;
  pending.length = 0;
  visitor++;
  sendMail.mockReset().mockResolvedValue({});
  revalidatePath.mockReset();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("ADMIN_PASSKEY", "test-passcode");
  vi.stubEnv("GMAIL_USER", "restaurant@example.com");
  vi.stubEnv("GMAIL_APP_PASSWORD", "test");
  vi.stubEnv("ADMIN_NOTIFY_EMAIL", "alerts@example.com");
  vi.stubEnv("RESEND_API_KEY", "");
  // Wednesday 20 January 2027, 13:30 in Buea
  vi.useFakeTimers({ now: new Date("2027-01-20T12:30:00Z"), toFake: ["Date"] });
});

function request(body?: unknown, passcode?: string) {
  return new Request("http://localhost/api", {
    method: body === undefined ? "GET" : "POST",
    // A new address each test, so the hourly limit does not carry over
    headers: { "x-forwarded-for": `10.0.0.${visitor}`, ...(passcode && { Authorization: `Bearer ${passcode}` }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const emails = () =>
  sendMail.mock.calls.map(([mail]) => ({ to: mail.to.address, subject: mail.subject as string }));

const valid = {
  name: "Ada Test",
  email: "ada@example.com",
  phone: "+237 600000000",
  guests: 2,
  date: "2027-01-21",
  time: "7:00 PM",
};

describe("making a booking", () => {
  it("saves it as pending and does not tell the customer it is confirmed", async () => {
    const res = await bookings.POST(request(valid));
    await Promise.all(pending);

    expect(res.status).toBe(201);
    expect([...db.rows("reservations").values()]).toMatchObject([{ name: "Ada Test", status: "pending" }]);
    expect(emails()).toHaveLength(2);
    expect(emails().find(({ to }) => to === "ada@example.com")?.subject).toMatch(/received your table request/);
    expect(emails().some(({ to }) => to === "alerts@example.com")).toBe(true);
  });

  it.each([
    ["a Monday", { date: "2027-01-25" }, /closed on Mondays/],
    ["a past date", { date: "2027-01-19" }, /has passed/],
    ["an earlier time today", { date: "2027-01-20", time: "12:00 PM" }, /time has passed/],
    ["a time that is not offered", { time: "3:15 AM" }, /listed times/],
  ])("refuses %s even without the form", async (_name, change, message) => {
    const res = await bookings.POST(request({ ...valid, ...change }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(message);
    expect(db.rows("reservations").size).toBe(0);
  });

  it("refuses bookings while the settings say closed", async () => {
    await db.collection("settings").doc("site").set({ bookingsOpen: false });
    expect((await bookings.POST(request(valid))).status).toBe(409);
    expect(db.rows("reservations").size).toBe(0);
  });

  it("only alerts the restaurant when customer emails are off", async () => {
    await db.collection("settings").doc("site").set({ sendCustomerEmails: false, alertEmail: "boss@example.com" });
    await bookings.POST(request(valid));
    await Promise.all(pending);
    expect(emails().map(({ to }) => to)).toEqual(["boss@example.com"]);
  });
});

describe("answering a booking", () => {
  const answer = async (status: string, passcode = "test-passcode") => {
    const res = await booking.PUT(request({ status }, passcode), { params: Promise.resolve({ id: "b1" }) });
    return { status: res.status, body: await res.json() };
  };
  beforeEach(() => db.collection("reservations").doc("b1").set({ ...valid, status: "pending" }));

  it("emails the customer once, however often confirm is pressed", async () => {
    expect((await answer("confirmed")).body.customerEmail).toBe("sent");
    expect((await answer("confirmed")).body.customerEmail).toBe("not-sent");
    expect(emails()).toEqual([
      { to: "ada@example.com", subject: expect.stringContaining("Your table is confirmed") },
    ]);
  });

  it("tells staff when the email fails, and still saves the answer", async () => {
    sendMail.mockRejectedValue(new Error("down"));
    expect((await answer("confirmed")).body.customerEmail).toBe("failed");
    expect(db.rows("reservations").get("b1")?.status).toBe("confirmed");
  });

  it("does not email about a date that has passed", async () => {
    await db.collection("reservations").doc("b1").update({ date: "2027-01-10" });
    expect((await answer("cancelled")).body.customerEmail).toBe("not-sent");
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("needs the passcode, a known status and an existing booking", async () => {
    expect((await answer("confirmed", "wrong")).status).toBe(401);
    expect((await answer("maybe")).status).toBe(400);
    db.reset();
    expect((await answer("confirmed")).status).toBe(404);
    expect(sendMail).not.toHaveBeenCalled();
  });
});

describe("contact form", () => {
  const message = { name: "Ada", email: "ada@example.com", message: "Do you host birthdays?" };

  it("saves the message and emails the restaurant", async () => {
    expect((await contact.POST(request(message))).status).toBe(201);
    await Promise.all(pending);
    expect([...db.rows("messages").values()]).toMatchObject([message]);
    expect(sendMail.mock.calls[0][0]).toMatchObject({
      to: { address: "alerts@example.com" },
      replyTo: { address: "ada@example.com" },
    });
  });

  it("still delivers by email when the database is down", async () => {
    holder.db = null;
    expect((await contact.POST(request(message))).status).toBe(201);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("never claims success when the message went nowhere", async () => {
    holder.db = null;
    sendMail.mockRejectedValue(new Error("down"));
    expect((await contact.POST(request(message))).status).toBe(500);
  });

  it("rejects bots and empty messages, and hides messages from visitors", async () => {
    expect((await contact.POST(request({ ...message, contactUrl: "spam" }))).status).toBe(400);
    expect((await contact.POST(request({ ...message, message: " " }))).status).toBe(400);
    expect((await contact.GET(request())).status).toBe(401);
    expect(db.rows("messages").size).toBe(0);
  });
});

describe("admin settings", () => {
  const changed = {
    bookingsOpen: false,
    sendCustomerEmails: false,
    whatsappNumber: "+237 6 00 00 00 00",
    alertEmail: "",
  };

  it("keeps what was saved and refreshes the website", async () => {
    expect((await settings.PUT(request(changed, "test-passcode"))).status).toBe(200);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    const saved = await (await settings.GET(request(undefined, "test-passcode"))).json();
    expect(saved.data).toEqual({ ...changed, whatsappNumber: "237600000000" });
    expect(saved.defaultAlertEmail).toBe("alerts@example.com");
  });

  it("needs the passcode and valid values", async () => {
    expect((await settings.PUT(request(changed))).status).toBe(401);
    expect((await settings.GET(request())).status).toBe(401);
    expect((await settings.PUT(request({ ...changed, whatsappNumber: "12" }, "test-passcode"))).status).toBe(400);
    expect(db.rows("settings").size).toBe(0);
  });
});
