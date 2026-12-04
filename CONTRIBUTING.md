# Contributing

Thanks for helping other SAP Business One developers!

## What we welcome

- New recipes (a real business scenario solved with the Service Layer)
- Corrections to entity names, properties or behaviour for a specific SAP B1 version
- Examples in new languages (Python, C#, PHP, Go…)
- n8n workflows (exported as JSON, without credentials)

## Rules

1. **No secrets.** Never commit passwords, session ids, server addresses, licence keys or `.env` files.
2. **No real data.** Use the SAP demo company (`SBODEMOxx`) or fictional data. No real company, customer or vendor names.
3. **Write in your own words.** Do not copy SAP's official documentation; link to it instead.
4. **State the version.** If behaviour depends on the SAP B1 version or patch level, say so (e.g. "tested on 10.0 FP 2502, HANA").
5. **Keep recipes runnable.** A recipe should work when pasted, after changing only the variables at the top.

## Recipe template

```markdown
# <What it does>

**Tested on:** SAP B1 10.0 FP xxxx, HANA / MS SQL

## Request
<the HTTP call(s)>

## Response (shortened)
<example JSON>

## Notes
<pitfalls, permissions needed, performance tips>
```
