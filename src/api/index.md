---
title: 'DevDesk App API Reference'
description: 'REST API reference for the DevDesk App API: authentication with a free API key, daily limits, errors, and all 19 operations for UPI links, GST JSON, CTC salary, profit and ROAS, webhooks, WhatsApp, JSON and text.'
---
# DevDesk App API Reference

The DevDesk App API is a free REST API for jobs Indian online sellers, payroll teams and automation builders repeat every day: UPI payment links, GST return JSON, CTC salary breakup, profit and ROAS, webhook signature checks and WhatsApp messages, plus JSON and text helpers.

You can call it from any HTTP client, or from n8n with the [DevDesk App node](/n8n/) (`n8n-nodes-devdeskapp` version 0.2.0 or later).

Invoices have an API of their own under `/api/invoices/v1`, with the same key. The easiest way to use it is the [DevDesk Invoices node](/n8n/invoices).

| | |
|---|---|
| Base URL | `https://www.devdeskapp.com/api/v1` |
| Format | JSON in, JSON out |
| Auth | `Authorization: Bearer <api key>` |
| Free plan | 1,000 requests per key per day, reset at 00:00 UTC |
| Get a key | [devdeskapp.com/developers](https://www.devdeskapp.com/developers) |

## Authentication

1. Open [devdeskapp.com/developers](https://www.devdeskapp.com/developers).
2. Enter your email, accept the API terms and pass the security check.
3. Copy the key (it starts with `ddk_`). It is shown **once**; DevDesk App does not store keys, so create a new one if you lose it.

Send the key on every request:

```bash
curl https://www.devdeskapp.com/api/v1/me \
  -H "Authorization: Bearer YOUR_API_KEY"
```

```json
{ "valid": true, "keyId": "3f9a1c2b7d4e8f60", "plan": "free", "dailyLimit": 1000, "createdAt": "2026-12-17T10:00:00.000Z" }
```

The header `X-API-Key: YOUR_API_KEY` works too.

### In n8n

1. Install `n8n-nodes-devdeskapp` from **Settings → Community Nodes** ([installation guide](/n8n/installation)).
2. Add the **DevDesk App** node and choose **Create new credential**.
3. Paste the key into **API Key** and save. n8n calls `GET /me` to check it.
4. Leave **Base URL** as `https://www.devdeskapp.com/api/v1`.

## Requests and responses

Every operation is a `POST` to `/{resource}/{operation}` with a JSON body. Body field names are the same as the n8n node's parameter names.

```bash
curl -X POST https://www.devdeskapp.com/api/v1/ecommerce/upiQr \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"payeeVpa":"store@okaxis","payeeName":"My Store","amount":499,"transactionRef":"ORD4092"}'
```

```json
{
  "upiUri": "upi://pay?pa=store%40okaxis&pn=My+Store&am=499.00&tr=ORD4092&cu=INR",
  "payeeVpa": "store@okaxis",
  "payeeName": "My Store",
  "amount": 499,
  "currency": "INR",
  "transactionRef": "ORD4092",
  "transactionNote": "",
  "intentUrl": "upi://pay?pa=store%40okaxis&pn=My+Store&am=499.00&tr=ORD4092&cu=INR",
  "reference": "https://www.devdeskapp.com/upi-qr-generator"
}
```

Successful operation responses carry `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` headers.

`GET /api/v1` (no key needed) returns the API version and the list of operations.

## Errors

Errors use HTTP status codes and one JSON shape:

```json
{ "error": { "code": "invalid_input", "message": "'payeeVpa' must be a UPI ID like store@okaxis." } }
```

| Status | `code` | What to do |
|---|---|---|
| 400 | `invalid_input`, `invalid_json` | Fix the field named in `message`. |
| 401 | `missing_api_key`, `invalid_api_key` | Send a valid key in the `Authorization` header. |
| 404 | `unknown_operation`, `not_found` | Check the resource and operation in the URL. |
| 405 | `method_not_allowed` | Operations use `POST`; `/me` uses `GET`. |
| 429 | `daily_limit_reached` | Wait for the reset at 00:00 UTC, or [contact us](https://www.devdeskapp.com/contact) for a higher limit. |
| 500 | `internal_error` | Retry; email support@devdeskapp.com if it keeps happening. |
| 503 | `not_configured` | Temporary; try again later. |

In n8n the node shows the same `message` and `code`, so you can see which field to fix:

<div class="doc-image">
  <img src="/images/fig-node-api-error.png" alt="DevDesk App node in n8n showing the API error: 'payeeVpa' must be a UPI ID like store@okaxis, with error code invalid_input" />
</div>
<div class="doc-caption">A wrong UPI ID in <strong>E-Commerce → Create UPI Payment Link</strong> and the error n8n shows.</div>

## Privacy

Request bodies are processed in memory to build the response and are not stored or logged. Webhook secrets are used once to check the signature and then dropped. Details are in the [Privacy Policy](https://www.devdeskapp.com/privacy-policy#api) and the [API terms](https://www.devdeskapp.com/terms-and-conditions#api).

## Operations

### E-commerce (`ecommerce`)

#### `POST /ecommerce/upiQr` — Create UPI payment link

| Field | Type | Notes |
|---|---|---|
| `payeeVpa` | string, required | UPI ID, e.g. `store@okaxis` |
| `payeeName` | string | Shown in the payer's app |
| `amount` | number | INR, 0.01 to 10,000,000. Leave out for a customer-entered amount |
| `transactionRef` | string | Your order ID |
| `transactionNote` | string | Short note |
| `currency` | string | Must be `INR` (default) |

Returns `upiUri`, `intentUrl` and the cleaned fields.

#### `POST /ecommerce/gstJsonToTable` — Convert GST JSON to rows

| Field | Type | Notes |
|---|---|---|
| `returnType` | `gstr1` \| `gstr3b` \| `gstr2b` | Default `gstr1` |
| `gstSection` | `all` \| `b2b` \| `b2cs` | GSTR-1 only |
| `gstJsonInput` | object or JSON string, required | The return JSON from the GST portal or offline tool |

Returns `rows`, `totalRows`, `totalTaxableValue`, `totalTax`, `gstin`, `period`.

#### `POST /ecommerce/profitCalculator` — Calculate profit and ROAS

Fields (numbers, all optional): `sellingPrice`, `cogs`, `shippingFee`, `adSpend`, `rtoRatePct` (0 to 100), `commissionFeePct` (0 to 100), `closingFee`, `gstRatePct` (default 18), and `platform` (`shopify`, `amazon`, `flipkart`, `custom`).

Returns `netProfit`, `netMarginPct`, `breakEvenRoas`, `effectiveRevenue`, `totalDeductions` and a `breakdown`.

#### `POST /ecommerce/webhookVerifier` — Verify webhook signature

| Field | Type | Notes |
|---|---|---|
| `provider` | `razorpay` \| `shopify` \| `stripe` \| `custom` | `custom` = hex HMAC-SHA256 |
| `webhookSecret` | string | From the provider dashboard |
| `signatureHeader` | string | `x-razorpay-signature`, `x-shopify-hmac-sha256` or `stripe-signature` value |
| `rawBody` | string or object | The body exactly as received |
| `webhookEvent` | string | Echoed back for your logs |

Returns `verified` (true or false), `provider`, `event`, and `timestamp` (Stripe) or `error` when a field is missing. A wrong signature is not an HTTP error: it returns `200` with `verified: false`.

#### `POST /ecommerce/whatsappPayload` — Build WhatsApp button message

Fields: `recipientPhone` (required, 8 to 15 digits with country code), `bodyText` (required), `headerText`, `footerText`, `buttons` (comma separated or JSON array, up to 3, 20 characters each), `eventType` (`orderConfirmation`, `paymentRequest`, `abandonedCart`, `custom`).

Returns `payload` ready for `POST https://graph.facebook.com/v20.0/{phone-number-id}/messages`, plus `buttons` and a `preview`.

#### `POST /ecommerce/catalogMapper` — Map product catalog

Fields: `sourcePlatform` and `targetPlatform` (`woocommerce`, `shopify`, `googleMerchant`), `catalogInput` (array of products, one product, `{ "items": [...] }`, or JSON text; up to 5,000 items).

Returns `items` in the target format and `totalItems`.

#### `POST /ecommerce/shippingLabelCrop` — Get shipping label crop size

Fields: `carrier` (`flipkart`, `amazon`, `meesho`, `delhivery`, `custom`), `pageFormat` (`a4`, `letter`), `labelSize` (`4x6`, `a6`), `thermalDpi` (`203`, `300`).

Returns `cropBox` in PDF points, `dimensions` and `printableAreaPct`.

### HR calculator (`calculator`)

#### `POST /calculator/ctcToInHand` — CTC to in-hand salary

Fields: `annualCtc` (INR, 0 or more), `basicPercentage` (1 to 100, default 50).

Returns `monthlyInHand`, `monthlyGross` and a `breakdown` (basic, employee and employer PF, professional tax, estimated monthly TDS) under the new tax regime for FY 2025-26.

### JSON (`json`)

| Operation | Fields | Returns |
|---|---|---|
| `prettify` | `jsonInput` (object or JSON string), `indentation` (`2`, `4`, `tab`) | `formatted` |
| `minify` | `jsonInput` | `minified` |
| `validate` | `jsonInput` | `valid`, `parsed` or `error` |

### Crypto (`crypto`)

| Operation | Fields | Returns |
|---|---|---|
| `hash` | `textPayload`, `hashAlgorithm` (`md5`, `sha1`, `sha256`, `sha512`) | `hash` (hex) |
| `base64Encode` | `textPayload` | `encoded` |
| `base64Decode` | `textPayload` | `decoded` |
| `uuid` | none | `uuid`, `version` |

### Text (`text`)

| Operation | Fields | Returns |
|---|---|---|
| `slugify` | `textInput` | `slug` |
| `caseConverter` | `textInput`, `targetCase` (`camelCase`, `pascalCase`, `kebabCase`, `snakeCase`, `upperCase`, `lowerCase`) | `result` |
| `urlEncode` | `textInput` | `encoded` |
| `urlDecode` | `textInput` | `decoded`, `success` |

## Versioning

The API is versioned in the path (`/api/v1`). Breaking changes go to a new version and are announced to key holders by email first.
