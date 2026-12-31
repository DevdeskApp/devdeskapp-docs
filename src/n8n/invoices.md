---
title: 'DevDesk Invoices Node for n8n'
description: 'Create, issue and track GST and VAT invoices from n8n with the DevDesk Invoices node: installation, all 26 operations, line items, payments, PDF files and limits.'
---
# DevDesk Invoices Node for n8n

The DevDesk Invoices node connects n8n to [DevDesk Invoices](https://www.devdeskapp.com/invoices). A workflow can save customers and products, create and issue invoices, record payments and download the PDF. What you create in n8n also shows up on the invoices page, as long as you use the same API key.

It is a package of its own: [`@devdeskapp/n8n-nodes-devdeskapp`](https://www.npmjs.com/package/@devdeskapp/n8n-nodes-devdeskapp). The source is on [GitHub](https://github.com/DevdeskApp/n8n-nodes-devdeskapp).

::: tip Two packages with similar names
- `@devdeskapp/n8n-nodes-devdeskapp` holds the **DevDesk Invoices** node described here.
- `n8n-nodes-devdeskapp` holds the **DevDesk App** node with the [19 utility operations](/n8n/operations). The published templates use this one. Version 0.3.0 also contains a copy of the invoices node, but use the package above for new workflows.

You can install both on the same n8n. They share one credential type.
:::

## Install the node

1. In a self-hosted n8n, open **Settings → Community nodes** and select **Install a community node**.
2. Enter `@devdeskapp/n8n-nodes-devdeskapp`, accept the notice and select **Install**.
3. Open a workflow and search for **DevDesk Invoices**.

To install by hand, run this in `~/.n8n/nodes` and restart n8n:

```bash
npm install @devdeskapp/n8n-nodes-devdeskapp
```

## Connect your account

1. Create a free key at [devdeskapp.com/developers](https://www.devdeskapp.com/developers). It is shown only once.
2. In the node, choose **Create new credential** and paste the key into **API Key**.
3. Leave **Base URL** as `https://www.devdeskapp.com/api/v1` and save. n8n checks the key right away.

Your records belong to the key that made them. A new key starts empty, so keep the first one in a safe place.

## Create your first invoice

1. Add **DevDesk Invoices**, choose **Business → Create**, and enter your trade name and state. Do this once.
2. Add a second node with **Invoice → Create** and pick the business from the list.
3. Set **Buyer** to **New Buyer** and enter a name, or choose a saved customer.
4. Add a line with a description, quantity, unit price and tax rate.
5. Leave **Save As** on **Draft** and select **Execute step**.

<div class="doc-image">
  <img src="/images/fig-invoices-create.png" alt="DevDesk Invoices node in n8n: Invoice, Create with a new buyer and one line, and the draft in the output" />
</div>
<div class="doc-caption">Figure 1: A draft with one line. It has no number until it is issued.</div>

## Operations

| Resource | Operations |
| :--- | :--- |
| **Business** | Create, Delete, Get, Get Many, Update |
| **Customer** | Create, Create or Update, Delete, Get, Get Many, Update |
| **Invoice** | Create, Delete, Download PDF, Get, Get Many, Issue, Record Payment, Update, Void |
| **Product** | Create, Create or Update, Delete, Get, Get Many, Update |

**Create or Update** looks for a customer by your own **External ID**, or for a product by its **SKU**. It changes the record if it exists and creates it if it does not, so a workflow can run twice without leaving duplicates.

### Draft, issued, paid, void

| Status | What it means | What you can do |
| :--- | :--- | :--- |
| `draft` | No invoice number yet | Update, Issue, Delete |
| `issued` | Final, with a number | Record Payment, Void |
| `paid` | The full amount has come in | Void |
| `void` | Cancelled. The number stays in your records | Nothing, it stays as it is |

**Get** and **Download PDF** work in every status. The PDF of a draft, paid or void invoice carries a stamp that says so.

An issued invoice cannot be edited or deleted. If something is wrong, void it and create a new one.

### What an issued invoice returns

With **Simplify** on, **Invoice → Issue** returns the most useful fields:

```json
{
  "id": "inv_1p2g6qcm3vffd4ek",
  "number": "TST/26-27/0001",
  "status": "issued",
  "buyerName": "Nathan Smith",
  "total": 354,
  "balanceDue": 354,
  "currency": "INR",
  "issueDate": "2026-12-31",
  "dueDate": "2027-01-31",
  "upiLink": "upi://pay?pa=store%40okaxis&pn=Test%20Store%202&am=354.00&cu=INR&tn=Invoice%20TST%2F26-27%2F0001&tr=TST%2F26-27%2F0001"
}
```

`upiLink` is filled in when the business has a UPI ID and the invoice is in INR. Turn **Simplify** off to get the whole record with seller, buyer, lines and tax totals.

## Add line items

Set **Specify Line Items** to one of these:

- **Using Fields Below:** type each line, or pick a saved product, which brings its own price, tax rate and HSN code.
- **Using JSON:** pass a list from an earlier node. This is the usual choice for shop orders.

```json
[
  { "description": "Cotton kurta", "quantity": 2, "unitPrice": 799, "taxRate": 5 },
  { "description": "Gift wrap", "quantity": 1, "unitPrice": 50, "taxRate": 18, "hsn": "4819" }
]
```

Each line needs a `taxRate`, and 0 is fine when no tax applies. A line with a `productId` only needs a `quantity`. `hsn`, `unit` and `discountPercent` are optional.

## Tax

| Tax mode | Use it for | Tax rates |
| :--- | :--- | :--- |
| GST (India) | Sellers in India | 0, 0.25, 3, 5, 12, 18, 28 or 40 percent |
| VAT or Sales Tax | Sellers in other countries | 0 to 100 percent |
| No Tax | Invoices without tax | Not needed |

For GST, the node compares the state of the seller with the place of supply. The same state gives CGST and SGST, a different one gives IGST. The place of supply follows the buyer unless you set it under **Additional Fields**. For exports without IGST, turn on **Export Under LUT**.

If your shop prices already contain the tax, turn on **Prices Include Tax**.

## Example: invoice every paid order

1. **Shopify Trigger**, or any trigger that gives you an order.
2. **DevDesk Invoices → Customer → Create or Update**, with the shop's customer ID as **External ID**.
3. **DevDesk Invoices → Invoice → Create**. Use the customer from step 2, set **Save As** to **Issued Invoice** and give the lines as JSON:

   ```js
   {{ $('Shopify Trigger').item.json.line_items.map(i => ({ description: i.title, quantity: i.quantity, unitPrice: i.price, taxRate: 5 })) }}
   ```

4. **DevDesk Invoices → Invoice → Download PDF**. The file arrives in the binary field `data`, ready for an email node.

## Record a payment

Use **Invoice → Record Payment** after a payment webhook. Leave **Amount** out to record the full balance. Put the payment ID under **Reference** so you can match it later. The status changes to `paid` when nothing is left to pay.

## When something goes wrong

The node tells you what to correct. Missing values are caught before anything is sent:

| Message | What to do |
| :--- | :--- |
| `Line 1 has no tax rate` | Add `taxRate` to the line, or use 0. |
| `'Amount' is empty` | The expression found no value. Fix it, or remove the field to record the full balance. |
| `The filter 'Search' is empty` | Give the filter a value or remove it. |
| `Only drafts can be edited; this invoice is issued.` | Void the invoice and create a new one. |
| `amount is more than the balance due` | Check the amount against `balanceDue`. |
| `API key is not valid` | Paste the key again in the credential. |

<div class="doc-image">
  <img src="/images/fig-invoices-error.png" alt="DevDesk Invoices node in n8n showing that 7 is not a GST rate, with the list of allowed rates" />
</div>
<div class="doc-caption">Figure 2: A tax rate that does not exist in GST, and the message that lists the right ones.</div>

## Limits and large batches

The free plan allows 120 requests per minute, 500 invoices per month, 5,000 customers, 5,000 products and 10 businesses per key.

n8n sends all items at once. For more than 120 items, open the node's **Settings**, add **Batching** under **Request Options**, and use 50 items per batch with an interval of 30000 ms.

::: warning Leave Retry On Fail off for Create and Record Payment
A retry sends every item again, including the ones that were already saved. You would get duplicate invoices or payments.
:::

## Your data

Unlike the utility API, DevDesk Invoices has to store what you save: businesses, customers, products, invoices and payments. They are kept in a database in Singapore under the ID of your key, and no other key can open them. You can delete customers, products and drafts yourself. See the [Privacy Policy](https://www.devdeskapp.com/privacy-policy#api).

## Use it with an AI agent

The node can be attached to the **Tool** port of an n8n **AI Agent**. Start with reading operations such as **Get Many**. If the agent may create invoices, keep **Save As** on **Draft** so that a person can check them before they are issued.

## Related pages

- [Install community nodes step by step](/n8n/installation)
- [Operations of the DevDesk App node](/n8n/operations)
- [DevDesk App API](/api/)
