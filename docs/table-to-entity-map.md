# Table ↔ Service Layer entity map

SAP Business One stores data in tables such as `OCRD` or `ORDR`, while the Service Layer exposes **business objects** such as `BusinessPartners` or `Orders`. This page maps the most used tables to their Service Layer entities.

**Naming rules in SAP B1 tables**





## Master data

| Table | Description | Service Layer entity | Notes |
|---|---|---|---|

## Sales documents

| Header | Lines | Description | Service Layer entity |
|---|---|---|---|

## Purchasing documents

| Header | Lines | Description | Service Layer entity |
|---|---|---|---|

## Inventory and production

| Table | Description | Service Layer entity |
|---|---|---|


## Banking and finance

| Table | Description | Service Layer entity |
|---|---|---|


## CRM, service and people

| Table | Description | Service Layer entity |
|---|---|---|


## Customisation and metadata

| Table | Description | Service Layer entity |


## Document status values

Documents expose their status as enum values, not as the `O`/`C` codes stored in the database:

| Database (`DocStatus`) | Service Layer (`DocumentStatus`) |


Example: open sales orders of one customer:

```http
GET /b1s/v1/Orders?$filter=CardCode eq 'C20000' and DocumentStatus eq 'bost_Open'&$select=DocEntry,DocNum,DocDate,DocTotal
```

---

Found a missing table or a wrong name for your version? [Open an issue](../../issues) or send a pull request.
