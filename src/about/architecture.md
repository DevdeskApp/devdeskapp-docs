---
title: 'Architecture & Privacy'
description: 'How DevDeskApp handles data: web tools that process input in the browser, and an n8n node that calls the DevDesk App API, which processes requests in memory and stores nothing.'
---
# Architecture & Privacy

DevDeskApp is built privacy-first. The web tools process your input in the browser, and the n8n node (from version 0.2.0) sends each item to the [DevDesk App API](/api/), which processes it in memory and stores nothing. This page explains how each part handles data.

## Architectural model

<div class="doc-image">
  <img src="/images/fig-architecture.png" alt="DevDesk App architecture: web tools process input in the browser; the n8n node sends each item to the DevDesk App API, which processes it in memory and stores nothing" />
</div>
<div class="doc-caption">Figure 1: Web tools work in your browser; the n8n node uses the DevDesk App API, which keeps no request data.</div>

## Security and data isolation

### Web app (browser)
DevDeskApp Web is a Next.js site.
1. **Tools run in the browser.** Formatters, encoders, hash generators and calculators process your input with JavaScript in the page. Your input is not sent to a DevDeskApp server.
2. **Some tools use the network by design.** Tools such as the API request tester or AI chat send the requests you ask them to send, because that is their job.
3. **Site analytics.** The site records page-view analytics to understand which tools are used. The tools do not send what you type into them.

### n8n community node
From version 0.2.0, `n8n-nodes-devdeskapp` is a client for the [DevDesk App API](/api/):
- Each input item becomes one HTTPS `POST` to `https://www.devdeskapp.com/api/v1/{resource}/{operation}`, authenticated with your free API key.
- The API processes the request body in memory and returns the result. Request bodies are not stored or logged; only a per key request count is kept for the daily limit.
- Hashes use the Node.js `crypto` module (`createHash`, `randomUUID`). Text, JSON, casing and CTC operations are deterministic functions.
- The node keeps n8n item linking, so later nodes can reach the matching input item.
- API errors come back as a clear message and error code. See [API errors](/api/#errors).

### DevDesk Invoices
Invoices are the one part that stores data. Businesses, customers, products, invoices and payments are kept in a database in Singapore under the ID of your API key, and no other key can open them. See the [DevDesk Invoices node](/n8n/invoices#your-data).

## Scalability and performance

- **Throughput:** each item is one HTTPS round trip. The free plan allows 1,000 requests per key per day, shown in the `X-RateLimit-*` response headers. See [Node vs Code vs HTTP Request](/solutions/).
- **Memory:** the API keeps nothing between requests. Nothing is cached between executions.
- **Deterministic results:** the same input and parameters always give the same output (UUID generation is the exception, by design). The node's test suite covers each operation.
