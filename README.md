<div align="center">

# SAP Business One Service Layer Cookbook

**Practical, copy-paste recipes to use the SAP B1 Service Layer from the web, Node.js, Python, n8n and AI agents.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![SAP B1](https://img.shields.io/badge/SAP%20Business%20One-10.0-0FAAFF)
![HANA](https://img.shields.io/badge/HANA%20%26%20MS%20SQL-supported-lightgrey)
![n8n](https://img.shields.io/badge/n8n-workflows-EA4B71)
![MCP](https://img.shields.io/badge/MCP-ready-black)

</div>

---

The official Service Layer documentation tells you *what* exists. This cookbook shows you *how* to use it in real projects: logging in without leaking sessions, querying documents with OData, running saved SQL queries, writing to user-defined fields, automating with n8n, and connecting SAP B1 safely to AI assistants.

> **Not affiliated with SAP SE.** SAP and SAP Business One are trademarks of SAP SE. All examples use the SAP demo company or fictional data.

## Contents

| | |
|---|---|
| **Getting started** | [Quick start](#quick-start) · [How the Service Layer works](#how-the-service-layer-works) |
| **Reference** | [Table ↔ entity map](docs/table-to-entity-map.md) — find the Service Layer name of any SAP B1 table |
| **Guides** | [Login & sessions](docs/01-login-sessions.md) · CRUD · OData queries · SQLQueries · Batch · UDF/UDT · Errors · Performance *(in progress)* |
| **Ready to run** | [`.http` requests](http/) · [curl](examples/curl/) · [TypeScript](examples/typescript/) · Python *(soon)* |
| **Automation** | [n8n workflows](n8n/) *(soon)* |
| **AI** | [Read-only MCP server](mcp-server/) *(soon)* |
| **Recipes** | [Business scenarios](recipes/) — create a quotation, open orders, stock by warehouse… *(soon)* |

## Quick start

The Service Layer is a REST/OData API that runs next to SAP Business One (version for SAP HANA, and MS SQL from 10.0). By default it listens on:

```
https://<your-server>:port/b1s/v1/     ← OData v3 style (most common)
https://<your-server>:port/b1s/v2/     ← OData v4
```

**1. Log in** — you get a session cookie (`B1SESSION`):

```bash
curl -k -c cookies.txt -X POST "https://sapserver:port/b1s/v1/Login" \
  -H "Content-Type: application/json" \
  -d '{"CompanyDB":"SBODEMOUS","UserName":"user","Password":"<password>"}'
```

**2. Read data** — the 5 most recent open sales orders:

```bash
curl -k -b cookies.txt \
  "https://sapserver:port/b1s/v1/Orders?\$select=DocEntry,DocNum,CardCode,DocTotal&\$filter=DocumentStatus%20eq%20'bost_Open'&\$orderby=DocEntry%20desc&\$top=5"
```

**3. Log out** — always. Every open session holds resources on the server:

```bash
curl -k -b cookies.txt -X POST "https://sapserver:port/b1s/v1/Logout"
```

> `-k` skips certificate validation. Fine for a lab, **never in production** — install a proper certificate instead.

## How the Service Layer works

```
 Your app / n8n / AI agent
          │  HTTPS + JSON (OData)
          ▼
 ┌─────────────────────┐
 │    Service Layer    │  ← business logic, validations, permissions, numbering
 └─────────────────────┘
          │
          ▼
   SAP Business One  (HANA or MS SQL)
```

- **Business objects, not tables.** You call `BusinessPartners`, not `OCRD`. See the [table ↔ entity map](docs/table-to-entity-map.md).
- **Safe writes.** Unlike direct database writes (unsupported by SAP), the Service Layer applies the same rules as the SAP client.
- **Stateful sessions.** Each login consumes a session (30 min idle timeout by default). Reuse sessions and log out.
- **Saved SQL.** `SQLQueries` lets you run parameterised `SELECT` statements for reporting.

## Who is this for?

- Web developers building portals, CRMs or e-commerce integrations on top of SAP B1
- Automation builders using **n8n**, Make or Power Automate
- SAP B1 partners and consultants who want reusable snippets
- Teams connecting SAP B1 to **AI assistants** through MCP

## Contributing

Recipes, corrections and new languages are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md). **Never commit credentials, company names or real customer data.**

## License

[MIT](LICENSE)

If this cookbook saved you time, consider giving it a ⭐ — it helps other SAP B1 developers find it.
