/**
 * Minimal SAP Business One Service Layer client (Node.js 20+, no dependencies).
 *
 * Usage:
 *   SL_URL=https://sapserver:50000/b1s/v1 SL_COMPANY=SBODEMOUS \
 *   SL_USER=manager SL_PASSWORD=*** npx tsx client.ts
 *
 * For self-signed certificates in a LAB only: NODE_TLS_REJECT_UNAUTHORIZED=0
 */

const BASE = process.env.SL_URL ?? "https://url:port/b1s/v1";

export class ServiceLayer {
  private cookie = "";

  constructor(
    private company = process.env.SL_COMPANY!,
    private user = process.env.SL_USER!,
    private password = process.env.SL_PASSWORD!,
  ) {}

  async login(): Promise<void> {
    const res = await fetch(`${BASE}/Login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ CompanyDB: this.company, UserName: this.user, Password: this.password }),
    });
    if (!res.ok) throw new Error(`Login failed: ${res.status} ${await res.text()}`);
    // Keep B1SESSION and ROUTEID cookies
    this.cookie = res.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .join("; ");
  }

  async logout(): Promise<void> {
    if (!this.cookie) return;
    await fetch(`${BASE}/Logout`, { method: "POST", headers: { Cookie: this.cookie } });
    this.cookie = "";
  }

  /** Generic request with one automatic re-login on 401. */
  async request<T = unknown>(method: string, path: string, body?: unknown, retry = true): Promise<T> {
    if (!this.cookie) await this.login();
    const res = await fetch(`${BASE}/${path}`, {
      method,
      headers: {
        Cookie: this.cookie,
        "Content-Type": "application/json",
        Prefer: "odata.maxpagesize=100",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401 && retry) {
      await this.login();
      return this.request<T>(method, path, body, false);
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`${method} ${path} → ${res.status}: ${err?.error?.message?.value ?? res.statusText}`);
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  /** Follows odata.nextLink to read every page of a collection. */
  async getAll<T = unknown>(path: string): Promise<T[]> {
    const rows: T[] = [];
    let next: string | undefined = path;
    while (next) {
      const page: { value: T[]; "odata.nextLink"?: string } = await this.request("GET", next);
      rows.push(...page.value);
      next = page["odata.nextLink"];
    }
    return rows;
  }
}

// Example: list open sales orders, then always log out.
async function main() {
  const sl = new ServiceLayer();
  try {
    const orders = await sl.getAll<{ DocNum: number; CardCode: string; DocTotal: number }>(
      "Orders?$select=DocNum,CardCode,DocTotal&$filter=DocumentStatus eq 'bost_Open'",
    );
    console.table(orders);
  } finally {
    await sl.logout();
  }
}

if (require.main === module) main().catch((e) => (console.error(e), process.exit(1)));
