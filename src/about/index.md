---
title: 'About DevDeskApp'
description: 'What DevDeskApp is: a privacy-first suite of 340+ browser-based developer tools, plus n8n community nodes for utilities and invoices.'
---
# About DevDeskApp

DevDeskApp is a developer productivity platform with **340+ browser-based tools** (formatters, encoders, generators and calculators), plus an open-source n8n community node that brings the most-used utilities into workflow automation.

## Mission

Every day, engineers and automation builders paste sensitive data into random online tools:
- connection strings and API payloads into online JSON formatters,
- passwords and tokens into third-party hash generators,
- salary figures into calculator websites.

DevDeskApp keeps that processing private:
1. **DevDeskApp Web** ([devdeskapp.com](https://www.devdeskapp.com/)): the tools process your input in your browser. It is not sent to a DevDeskApp server.
2. **n8n community node (`n8n-nodes-devdeskapp`)**: calls the free [DevDesk App API](/api/), which processes each request in memory and stores nothing.
3. **DevDesk Invoices** ([devdeskapp.com/invoices](https://www.devdeskapp.com/invoices)): keeps the customers, products and invoices you save, so you can open them again on the site or in n8n.

---

## The DevDeskApp ecosystem

### 1. DevDeskApp Web
More than 340 tools, grouped for everyday work:
- **Formatters:** JSON, XML, HTML, CSS, SQL, YAML and more.
- **Crypto and security:** MD5, SHA-1, SHA-256, SHA-512, HMAC, JWT decoding, password generation.
- **Encoders and decoders:** Base64, URL, HTML entities, hex, Unicode.
- **Generators:** UUID, ULID, Lorem Ipsum, QR codes, dummy data.
- **Calculators and converters:** CTC to in-hand salary, gratuity, HR metrics, timestamps, units.

### 2. n8n community node
`n8n-nodes-devdeskapp` brings **19 operations** in 5 resources (JSON, Crypto, Text, Calculator, E-commerce) into n8n as typed form fields, so you can format payloads, hash fields, convert case and estimate salaries without writing Code nodes. See the [Operations Reference](/n8n/operations).

### 3. DevDesk Invoices
GST and VAT invoices with payments and PDF files, on the [invoices page](https://www.devdeskapp.com/invoices) and through the [DevDesk Invoices node](/n8n/invoices).

---

## Core principles

- **Privacy first:** web tools process data in your browser, and the API processes n8n items in memory without storing them. Only DevDesk Invoices stores data, because it has to keep your invoices.
- **Clear errors:** the API returns a readable message and error code for every bad input.
- **Transparent maths:** calculators document their formulas. The CTC calculation shows the PF cap, PT and tax slabs it uses, and its output is an estimate.
- **Open source:** the n8n nodes are MIT licensed.

---

## Who uses DevDeskApp

- **Developers** format API responses, decode JWTs, generate UUIDs and test regular expressions without pasting data into a third-party server.
- **Automation builders** use the n8n node to clean webhook payloads, hash personal data before sending it to ad platforms and build URL slugs inside workflows.
- **HR and payroll teams in India** estimate in-hand salary, PF and professional tax from an annual CTC, in the browser or as an n8n step that feeds offer letters.
- **Students and learners** use the calculators and converters as a quick reference while studying networking, encoding or finance.

## Browser tool or n8n node?

Use **DevDeskApp Web** when a person needs a one-off answer: paste a payload, read the result, copy it. Use the **n8n node** when the same transformation has to run every time an event arrives, such as each new lead, payment webhook or blog post. Both are built around the same everyday operations, so a result you check by hand in the browser is the kind of step you can then automate.

## Where to start

1. Read [Installation](/n8n/installation) to add `n8n-nodes-devdeskapp` to a self-hosted n8n instance.
2. Browse the [Operations Reference](/n8n/operations) for every parameter and output field.
3. Import a ready-made workflow from the [Templates](/templates/) section and adapt it.
4. See [Architecture](/about/architecture) for how the website, the nodes and the API handle your data.
