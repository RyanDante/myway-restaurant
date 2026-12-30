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
const auth = await import("@/app/api/admin/auth/route");
const passcode = await import("@/app/api/admin/passcode/route");
const staffBookings = await import("@/app/api/admin/reservations/route");
const menu = await import("@/app/api/menu/route");
const dish = await import("@/app/api/menu/[id]/route");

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

function request(body?: unknown, cookie = "", query = "") {
  return new Request(`http://localhost/api${query}`, {
    method: body === undefined ? "GET" : "POST",
    // A new address each test, so the hourly limit does not carry over
    headers: { "x-forwarded-for": `10.0.0.${visitor}`, cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** Logs in and returns the cookie the browser would send back. */
async function logIn(passkey = "test-passcode") {
  const res = await auth.POST(request({ passkey }));
  return { res, cookie: res.headers.get("set-cookie")?.split(";")[0] ?? "" };
}
const withId = (id: string) => ({ params: Promise.resolve({ id }) });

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

  it("takes pre-orders from the menu staff edit, and keeps the names and prices", async () => {
    const fish = { nameEn: "New Fish", nameFr: "Nouveau poisson", price: 4500, category: "seafood" };
    await db.collection("menu").doc("new-fish").set(fish);
    const preorder = { preorderType: "same", preorderedFood: "new-fish", lang: "fr" };
    expect((await bookings.POST(request({ ...valid, ...preorder }))).status).toBe(201);
    await Promise.all(pending);

    const saved = { guest: null, amount: 2, nameEn: "New Fish", nameFr: "Nouveau poisson", price: 4500 };
    expect([...db.rows("reservations").values()]).toMatchObject([{ lang: "fr", preorder: [saved] }]);
    const toCustomer = sendMail.mock.calls.find(([mail]) => mail.to.address === "ada@example.com")?.[0];
    expect(toCustomer.subject).toMatch(/bien reçu votre demande/);
    expect(toCustomer.text).toContain("Nouveau poisson x2");
  });

  it("refuses a dish that is sold out or gone, and sends the current menu", async () => {
    await db.collection("menu").doc("fish").set({ nameEn: "Fish", nameFr: "", price: 1, category: "seafood", soldOut: true });
    const guestOrders = JSON.stringify({ 1: { foodId: "fish", drinkId: "" } });
    for (const choice of [
      { preorderType: "different", guestOrders },
      { preorderType: "same", preorderedFood: "gone" },
    ]) {
      const res = await bookings.POST(request({ ...valid, ...choice }));
      expect(res.status).toBe(409);
      expect(await res.json()).toMatchObject({ error: expect.stringContaining("no longer available"), menu: [{ id: "fish", soldOut: true }] });
    }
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
  const change = async (body: unknown, cookie?: string) => {
    const res = await booking.PUT(request(body, cookie ?? (await logIn()).cookie), withId("b1"));
    return { status: res.status, body: await res.json() };
  };
  const answer = (status: string, cookie?: string) => change({ status }, cookie);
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

  it("records a no-show without emailing, and only once the time has passed", async () => {
    await answer("confirmed");
    sendMail.mockClear();
    expect((await answer("no_show")).status).toBe(409);
    await db.collection("reservations").doc("b1").update({ date: "2027-01-20", time: "12:00 PM" });
    expect((await answer("no_show")).status).toBe(200);
    expect((await answer("confirmed")).body.customerEmail).toBe("not-sent");
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("keeps staff notes out of the customer's email", async () => {
    expect((await change({ staffNote: "Argued about the bill" })).status).toBe(200);
    expect(db.rows("reservations").get("b1")).toMatchObject({ staffNote: "Argued about the bill", status: "pending" });
    await answer("confirmed");
    expect(JSON.stringify(sendMail.mock.calls)).not.toContain("Argued");
  });

  it("needs a login, a known status and an existing booking", async () => {
    expect((await answer("confirmed", "myway_admin=wrong")).status).toBe(401);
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
    expect((await settings.PUT(request(changed, (await logIn()).cookie))).status).toBe(200);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    const saved = await (await settings.GET(request(undefined, (await logIn()).cookie))).json();
    expect(saved.data).toEqual({ ...changed, whatsappNumber: "237600000000" });
    expect(saved.defaultAlertEmail).toBe("alerts@example.com");
  });

  it("needs a login and valid values", async () => {
    expect((await settings.PUT(request(changed))).status).toBe(401);
    expect((await settings.GET(request())).status).toBe(401);
    expect((await settings.PUT(request({ ...changed, whatsappNumber: "12" }, (await logIn()).cookie))).status).toBe(400);
    expect(db.rows("settings").size).toBe(0);
  });
});

describe("logging in", () => {
  const wrong = async () => (await auth.POST(request({ passkey: "guess" }))).status;
  const wait = (minutes: number) => vi.setSystemTime(Date.now() + minutes * 60_000);

  it("gives a cookie that scripts and other websites cannot use, never the passcode", async () => {
    const { res, cookie } = await logIn();
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toMatch(/HttpOnly/i);
    expect(res.headers.get("set-cookie")).toMatch(/SameSite=strict/i);
    expect(cookie + (await res.text())).not.toContain("test-passcode");
    expect((await bookings.GET(request(undefined, cookie))).status).toBe(200);
  });

  it("refuses forged and expired logins", async () => {
    const { cookie } = await logIn();
    const forged = cookie.replace(/=\d+/, `=${Date.now() + 9e9}`);
    expect((await bookings.GET(request(undefined, forged))).status).toBe(401);
    wait(8 * 24 * 60);
    expect((await bookings.GET(request(undefined, cookie))).status).toBe(401);
  });

  it("waits 5 minutes after 5 wrong tries, then 10, then 15", async () => {
    for (let i = 0; i < 4; i++) expect(await wrong()).toBe(401);
    for (const minutes of [5, 10, 15]) {
      expect(await wrong()).toBe(429);
      // Even the right passcode is refused until the wait is over
      wait(minutes - 1);
      expect((await logIn()).res.status).toBe(429);
      wait(1.1);
    }
    expect((await logIn()).res.status).toBe(200);
    expect(db.rows("loginAttempts").size).toBe(0);
  });

  it("counts each visitor separately and does not save their address", async () => {
    for (let i = 0; i < 5; i++) await wrong();
    expect(JSON.stringify([...db.rows("loginAttempts")])).not.toContain("10.0.0.");
    visitor++;
    expect((await logIn()).res.status).toBe(200);
  });

  it("refuses to log anyone in when tries cannot be counted", async () => {
    holder.db = { ...db, runTransaction: () => Promise.reject(new Error("down")) };
    expect((await logIn()).res.status).toBe(503);
  });

  it("changes the passcode, stores only its hash and logs other devices out", async () => {
    const { cookie } = await logIn();
    const next = "a-much-longer-code-7";
    expect((await passcode.PUT(request({ current: "nope", next }, cookie))).status).toBe(400);
    const res = await passcode.PUT(request({ current: "test-passcode", next }, cookie));
    expect(res.status).toBe(200);
    expect(JSON.stringify([...db.rows("settings")])).not.toContain(next);
    expect((await bookings.GET(request(undefined, cookie))).status).toBe(401);
    expect((await logIn(next)).res.status).toBe(200);
    expect((await logIn()).res.status).toBe(401);
  });
});

describe("the admin booking list", () => {
  it("reports a failure instead of an empty list", async () => {
    const { cookie } = await logIn();
    holder.db = { ...db, collection: (name: string) => (name === "reservations" ? null : db.collection(name)) };
    const res = await bookings.GET(request(undefined, cookie));
    expect(res.status).toBe(500);
    expect((await res.json()).data).toBeUndefined();
  });

  it("can return only what changed", async () => {
    const { cookie } = await logIn();
    await db.collection("reservations").doc("old").set({ ...valid, updatedAt: "2027-01-01T00:00:00Z" });
    await bookings.POST(request(valid));
    const res = await bookings.GET(request(undefined, cookie, "?since=2027-01-20T12:00:00.000Z"));
    expect((await res.json()).data).toMatchObject([{ name: "Ada Test", source: "website" }]);
  });
});

describe("bookings added by staff", () => {
  const walkIn = {
    name: "Walk In",
    phone: "",
    email: "",
    guests: 3,
    date: "2027-01-20",
    time: "1:00 PM",
    specialRequests: "",
    staffNote: "Table 5",
    emailCustomer: false,
  };

  it("saves them as confirmed, even earlier today, without an email", async () => {
    const res = await staffBookings.POST(request(walkIn, (await logIn()).cookie));
    expect(res.status).toBe(201);
    expect((await res.json()).data).toMatchObject({ status: "confirmed", source: "staff", staffNote: "Table 5" });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("emails the guest only when asked", async () => {
    const { cookie } = await logIn();
    const res = await staffBookings.POST(request({ ...walkIn, email: "ada@example.com", emailCustomer: true }, cookie));
    expect((await res.json()).customerEmail).toBe("sent");
    expect(JSON.stringify(sendMail.mock.calls)).not.toContain("Table 5");
  });

  it("needs a login, an open day and an address to email", async () => {
    expect((await staffBookings.POST(request(walkIn))).status).toBe(401);
    const { cookie } = await logIn();
    const closed = await staffBookings.POST(request({ ...walkIn, date: "2027-01-25" }, cookie));
    expect(await closed.json()).toMatchObject({ field: "date" });
    expect((await staffBookings.POST(request({ ...walkIn, emailCustomer: true }, cookie))).status).toBe(400);
    expect(db.rows("reservations").size).toBe(0);
  });
});

describe("the menu", () => {
  const ndole = {
    nameEn: "Ndolé Royale",
    nameFr: "",
    descriptionEn: "",
    descriptionFr: "",
    price: 5000,
    category: "local",
    image: "",
    dietary: [],
    featured: false,
    soldOut: false,
  };

  it("never replaces a dish that has the same ID", async () => {
    const { cookie } = await logIn();
    expect((await menu.POST(request(ndole, cookie))).status).toBe(201);
    const again = await menu.POST(request({ ...ndole, price: 1 }, cookie));
    expect(again.status).toBe(409);
    expect((await again.json()).error).toContain("Ndolé Royale");
    expect(db.rows("menu").get("ndole-royale")?.price).toBe(5000);
  });

  it("marks a dish as sold out without touching the rest", async () => {
    const { cookie } = await logIn();
    await menu.POST(request(ndole, cookie));
    expect((await dish.PUT(request({ soldOut: true }, cookie), withId("ndole-royale"))).status).toBe(200);
    expect(db.rows("menu").get("ndole-royale")).toMatchObject({ soldOut: true, price: 5000 });
    // Once for adding it, once for the change, so visitors see both at once
    expect(revalidatePath).toHaveBeenCalledTimes(2);
    expect((await dish.PUT(request({ price: "free" }, cookie), withId("ndole-royale"))).status).toBe(400);
    expect((await dish.PUT(request({ soldOut: true }, cookie), withId("missing"))).status).toBe(404);
    expect((await dish.PUT(request({ soldOut: false }), withId("ndole-royale"))).status).toBe(401);
  });
});
