# Login and sessions

Every Service Layer call needs a valid session. Getting sessions right is the difference between a stable integration and a server that slows down every morning.

## Log in

```http
POST /b1s/v1/Login
Content-Type: application/json

{
  "CompanyDB": "SBODEMOUS",
  "UserName": "user",
  "Password": "<password>"
}
```

The response contains a `SessionId` and the server sets two cookies:

| Cookie | Purpose |
|---|---|
| `B1SESSION` | Your session id. Send it with every request. |
| `ROUTEID` | Load-balancer affinity (only when several Service Layer nodes run). Send it too. |

```json
{
  "SessionId": "1a2b3c4d-....",
  "Version": "1000250",
  "SessionTimeout": 30
}
```

`SessionTimeout` is in **minutes of inactivity**. Every request resets the timer.

## Use the session

Send the cookies with every call:

```http
GET /b1s/v1/BusinessPartners('C20000')?$select=CardCode,CardName
Cookie: B1SESSION=1a2b3c4d-....; ROUTEID=.node1
```

## Log out

```http
POST /b1s/v1/Logout
Cookie: B1SESSION=1a2b3c4d-....
```

**Why it matters:** each session reserves memory and a database connection on the server. Scheduled jobs that log in every run and never log out pile up idle sessions until they time out. With many jobs starting at the same hour, this creates CPU and memory peaks, and requests start failing (often with `502 Bad Gateway`).

## Best practices

1. **One session per job run, then log out** — use `try / finally` so logout runs even when the job fails.
2. **Reuse a session for a batch of calls**, instead of one login per request.
3. **Long-running services** (a web app, a CRM): keep a small pool of sessions, refresh on `401`, log out on shutdown.
4. **Spread scheduled jobs** in time instead of starting them all at 08:00.
5. **Use a technical user** with only the permissions the integration needs.
6. **Never hard-code passwords.** Use environment variables or your platform's credential store.

## Handling an expired session

When the session expires you receive `401 Unauthorized`. Log in again once and retry the request:

```ts
async function call(path: string, init: RequestInit = {}) {
  let res = await fetch(BASE + path, { ...init, headers: { ...init.headers, Cookie: cookie } });
  if (res.status === 401) {
    cookie = await login();               // re-authenticate once
    res = await fetch(BASE + path, { ...init, headers: { ...init.headers, Cookie: cookie } });
  }
  return res;
}
```

See [`examples/typescript/client.ts`](../examples/typescript/client.ts) for a complete client.
