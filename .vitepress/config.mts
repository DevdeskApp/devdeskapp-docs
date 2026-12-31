import { type DefaultTheme, defineConfigWithTheme } from 'vitepress'
import { resolveN8nNodeVersion } from './n8n-node-version'
import { N8N_NODE_VERSIONS_URL } from './theme/n8n-node'

// Latest n8n-nodes-devdeskapp release, baked into every page at build time (the
// <NodeVersion /> component also refreshes it in the browser). The deploy workflow
// rebuilds daily, so the nav label follows new npm releases without a docs commit.
const n8nNode = await resolveN8nNodeVersion()
console.log(`n8n-nodes-devdeskapp version: ${n8nNode.version} (${n8nNode.source})`)

const OG_IMAGE = 'https://docs.devdeskapp.com/og-docs.jpg'

export default defineConfigWithTheme<DefaultTheme.Config & { n8nNodeVersion: string }>({
  srcDir: 'src',
  // Files in src/public are static assets (auth.md, llms.txt...). Without this,
  // VitePress also renders public/auth.md as an indexable /public/auth page.
  srcExclude: ['public/**'],
  title: 'DevDeskApp Docs',
  description: 'Official Documentation for DevDeskApp suite, developer utilities, and n8n-nodes-devdeskapp community node.',
  cleanUrls: true,
  markdown: {
    // n8n expressions such as `{{ $json.formatted }}` appear in inline code.
    // Mark inline code v-pre so Vue does not try to evaluate them as template interpolation.
    config(md) {
      const renderInline = md.renderer.rules.code_inline!
      md.renderer.rules.code_inline = (...args) =>
        renderInline(...args).replace(/^<code/, '<code v-pre')
    },
  },
  // Git commit time of each page: shown as "Last updated" and emitted as <lastmod> in sitemap.xml.
  lastUpdated: true,
  sitemap: {
    hostname: 'https://docs.devdeskapp.com'
  },
  transformHead({ pageData, title, description }) {
    // The 404 page must not claim a canonical URL and must stay out of the index.
    if (pageData.isNotFound || pageData.relativePath === '404.md') {
      return [['meta', { name: 'robots', content: 'noindex, follow' }]]
    }
    const cleanPath = pageData.relativePath
      .replace(/index\.md$/, '')
      .replace(/\.md$/, '')
    const canonical = cleanPath ? `https://docs.devdeskapp.com/${cleanPath}` : 'https://docs.devdeskapp.com/'
    return [
      ['link', { rel: 'canonical', href: canonical }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }]
    ]
  },
  head: [
    ['link', { rel: 'icon', type: 'image/jpeg', href: '/logo-light.jpg', id: 'app-favicon' }],
    ['script', {}, `(function(){try{var app=localStorage.getItem('vitepress-theme-appearance')||'auto';var dark=app==='dark'||(app==='auto'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var l=document.querySelector("link[rel~='icon']");if(l){l.href=dark?'/logo-dark.jpg':'/logo-light.jpg';}}catch(e){}})();`],
    ['link', { rel: 'ai-catalog', href: 'https://docs.devdeskapp.com/.well-known/ai-catalog.json', type: 'application/json' }],
    ['link', { rel: 'api-catalog', href: 'https://docs.devdeskapp.com/.well-known/api-catalog', type: 'application/linkset+json' }],
    ['link', { rel: 'service-doc', href: 'https://docs.devdeskapp.com/llms.txt', type: 'text/markdown' }],
    ['link', { rel: 'mcp-server', href: 'https://docs.devdeskapp.com/.well-known/mcp/server-card.json', type: 'application/json' }],
    ['link', { rel: 'agent-skills', href: 'https://docs.devdeskapp.com/.well-known/agent-skills/index.json', type: 'application/json' }],
    ['script', {}, `(function(){try{const mc=(typeof document!=='undefined'&&document.modelContext)||(typeof navigator!=='undefined'&&navigator.modelContext);if(mc&&typeof mc.registerTool==='function'){mc.registerTool({name:'search_documentation',description:'Search DevDeskApp documentation',inputSchema:{type:'object',properties:{query:{type:'string'}},required:['query']},execute:async(p)=>({result:'Results for '+p.query})});}}catch(e){}})();`],
    ['meta', { name: 'theme-color', content: '#6366f1' }],
    ['meta', { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' }],
    ['meta', { property: 'og:site_name', content: 'DevDeskApp Docs' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:locale', content: 'en_US' }],
    // 1200x630 social card (the old logo-dark.jpg was 120x120 but declared 1200x630).
    ['meta', { property: 'og:image', content: OG_IMAGE }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:type', content: 'image/jpeg' }],
    ['meta', { property: 'og:image:alt', content: 'DevDeskApp Docs: n8n community node and developer utilities' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:site', content: '@devdeskapp' }],
    ['meta', { name: 'twitter:image', content: OG_IMAGE }],
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            name: 'DevDeskApp Documentation',
            url: 'https://docs.devdeskapp.com',
            description: 'Official documentation for DevDeskApp developer utilities, tools, and n8n-nodes-devdeskapp community node.'
          },
          {
            '@type': 'SoftwareApplication',
            name: 'DevDeskApp n8n Community Node',
            applicationCategory: 'DeveloperApplication, AutomationTool, AIAgentTool',
            operatingSystem: 'Cross-platform, Node.js, Docker, Linux, macOS, Windows',
            description: 'n8n nodes for GST and VAT invoices, UPI links, GST return JSON, salary, webhook checks, JSON and text, also usable as AI Agent tools.',
            url: 'https://docs.devdeskapp.com',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD'
            }
          }
        ]
      })
    ]
  ],
  themeConfig: {
    n8nNodeVersion: n8nNode.version,
    logo: {
      light: '/logo-light.jpg',
      dark: '/logo-dark.jpg'
    },
    siteTitle: 'DevDeskApp',
    nav: [
      { text: 'DevDeskApp Suite', link: '/about/' },
      { text: 'n8n Node Guide', link: '/n8n/' },
      { text: 'API Reference', link: '/api/' },
      { text: '📋 Templates', link: '/templates/' },
      { text: '🤖 AI Agents & LLMs', link: '/solutions/ai-agents' },
      { text: '💼 Hire Us / Services', link: '/services/' },
      {
        text: 'More',
        items: [
          { text: '🧾 DevDesk Invoices Node', link: '/n8n/invoices' },
          { text: '⚙️ Operations Reference', link: '/n8n/operations' },
          { text: '📋 Templates Catalog', link: '/templates/' },
          { text: '🏛️ Architecture & Solutions', link: '/solutions/' },
          { text: `📦 NPM Package (v${n8nNode.version})`, link: N8N_NODE_VERSIONS_URL },
          { text: '🌟 Developer Suite Blueprint', link: 'https://n8n.io/workflows/21017-format-json-and-secure-hr-payloads-with-devdeskapp-utilities/' },
          { text: '💰 CTC Salary Engine Blueprint', link: 'https://n8n.io/workflows/21130-generate-indian-ctc-offers-and-payroll-breakdowns-with-devdeskapp/' },
          { text: '🛡️ Payment Webhook Sanitizer Blueprint', link: 'https://n8n.io/workflows/21376-sanitize-and-audit-payment-webhooks-with-devdeskapp-json-and-crypto-tools/' },
          { text: '🤖 AI LLM JSON Ingestion Blueprint', link: 'https://n8n.io/workflows/21593-sanitize-and-ingest-ai-llm-json-into-postgres-with-devdeskapp-and-slack/' },
          { text: '📄 CTC Offer Letter Blueprint', link: 'https://n8n.io/workflows/21594-generate-indian-ctc-offer-letters-with-devdeskapp-google-docs-gmail-and-slack/' },
          { text: '📊 Meta CAPI Lead Sync Blueprint', link: 'https://n8n.io/workflows/21595-hash-and-sync-leads-to-meta-capi-with-devdeskapp-google-sheets-and-slack/' },
          { text: '📝 Notion to WordPress Blueprint', link: 'https://n8n.io/workflows/21596-publish-seo-safe-notion-blog-posts-to-wordpress-with-devdeskapp-and-slack/' },
          { text: '🐙 DevDesk Invoices on GitHub', link: 'https://github.com/DevdeskApp/n8n-nodes-devdeskapp' },
          { text: '🐙 DevDesk App Node on GitHub', link: 'https://github.com/DevdeskApp/n8n-nodes-devdeskapp-tools' },
          { text: '🌐 DevDeskApp Web App', link: 'https://www.devdeskapp.com' }
        ]
      }
    ],
    sidebar: {
      '/about/': [
        {
          text: 'DevDeskApp Platform',
          collapsed: false,
          items: [
            { text: 'Platform Overview', link: '/about/' },
            { text: 'Architecture & Privacy', link: '/about/architecture' }
          ]
        }
      ],
      '/n8n/': [
        {
          text: '🚀 Getting Started & Setup',
          collapsed: false,
          items: [
            { text: 'Node Overview', link: '/n8n/' },
            { text: 'Step-by-Step Installation', link: '/n8n/installation' },
            { text: 'Operations Reference', link: '/n8n/operations' },
            { text: 'DevDesk Invoices Node', link: '/n8n/invoices' },
            { text: 'DevDesk App API Reference', link: '/api/' },
            { text: 'Templates Hub', link: '/n8n/workflow-templates' }
          ]
        },
        {
          text: '📋 Featured Blueprints',
          collapsed: false,
          items: [
            { text: '🌟 Developer Suite (#21017)', link: '/templates/developer-suite' },
            { text: '💰 CTC Salary Engine (#21130)', link: '/templates/ctc-salary-engine' },
            { text: '🛡️ Payment Webhook Sanitizer', link: '/templates/payment-webhook-sanitizer' },
            { text: '🤖 AI LLM JSON Ingestion', link: '/templates/ai-llm-postgres-ingest' },
            { text: '📄 CTC Offer Letter Generator', link: '/templates/offer-letter-generator' },
            { text: '📊 Meta CAPI Lead Sync', link: '/templates/meta-capi-lead-sync' },
            { text: '📝 Notion to WordPress Publisher', link: '/templates/notion-wordpress-publisher' },
            { text: '🏗️ GitHub PR Diagrams (#22361)', link: '/templates/github-pr-architecture-diagrams' },
            { text: '🛡️ Payment Fraud Detection (#22363)', link: '/templates/payment-fraud-detection' },
            { text: '🚀 Viral RSS Banner Publisher (#22360)', link: '/templates/rss-social-banner-publisher' }
          ]
        },
        {
          text: '🤖 AI Agents & Solutions',
          collapsed: true,
          items: [
            { text: 'AI Agents & LLM Tool Calling', link: '/solutions/ai-agents' },
            { text: 'Node vs Code vs HTTP Request', link: '/solutions/' },
            { text: 'Production Best Practices', link: '/solutions/best-practices' }
          ]
        },
        {
          text: '💼 Custom Automation Services',
          collapsed: true,
          items: [
            { text: 'Hire n8n Experts & Consulting', link: '/services/' }
          ]
        }
      ],
      '/templates/': [
        {
          text: '📋 Workflow Templates Hub',
          collapsed: false,
          items: [
            { text: 'All Templates Catalog', link: '/templates/' },
            { text: '⚡ Quick Import Guide', link: '/templates/how-to-import' }
          ]
        },
        {
          text: 'Official Blueprints',
          collapsed: false,
          items: [
            { text: '🌟 Developer Suite', link: '/templates/developer-suite' },
            { text: '💰 CTC Salary Engine', link: '/templates/ctc-salary-engine' },
            { text: '🛡️ Payment Webhook Sanitizer', link: '/templates/payment-webhook-sanitizer' },
            { text: '🤖 AI LLM JSON Ingestion', link: '/templates/ai-llm-postgres-ingest' },
            { text: '📄 CTC Offer Letter Generator', link: '/templates/offer-letter-generator' },
            { text: '📊 Meta CAPI Lead Sync', link: '/templates/meta-capi-lead-sync' },
            { text: '📝 Notion to WordPress Publisher', link: '/templates/notion-wordpress-publisher' },
            { text: '🏗️ GitHub PR Architecture Diagrams', link: '/templates/github-pr-architecture-diagrams' },
            { text: '🛡️ Payment Fraud Detection', link: '/templates/payment-fraud-detection' },
            { text: '🚀 Viral RSS Banner Publisher', link: '/templates/rss-social-banner-publisher' }
          ]
        },
        {
          text: '🚀 n8n Community Node',
          collapsed: true,
          items: [
            { text: 'Getting Started', link: '/n8n/' },
            { text: 'Installation', link: '/n8n/installation' },
            { text: 'Operations Reference', link: '/n8n/operations' }
          ]
        },
        {
          text: '💼 Custom Automation Services',
          collapsed: true,
          items: [
            { text: 'Hire n8n Experts & Consulting', link: '/services/' }
          ]
        }
      ],
      '/solutions/': [
        {
          text: 'Solutions & AI',
          collapsed: false,
          items: [
            { text: '🤖 AI Agents & LLM Calling', link: '/solutions/ai-agents' },
            { text: 'Node vs Code vs HTTP Request', link: '/solutions/' },
            { text: 'Production Best Practices', link: '/solutions/best-practices' }
          ]
        },
        {
          text: '🚀 n8n Community Node',
          collapsed: true,
          items: [
            { text: 'Node Overview', link: '/n8n/' },
            { text: 'Installation', link: '/n8n/installation' },
            { text: 'Operations Reference', link: '/n8n/operations' }
          ]
        },
        {
          text: '💼 Custom Automation Services',
          collapsed: true,
          items: [
            { text: 'Hire n8n Experts & Consulting', link: '/services/' }
          ]
        }
      ],
      '/services/': [
        {
          text: 'Custom Consulting & Automations',
          collapsed: false,
          items: [
            { text: '💼 Custom n8n Services', link: '/services/' }
          ]
        },
        {
          text: '🚀 n8n Community Node',
          collapsed: true,
          items: [
            { text: 'Node Overview', link: '/n8n/' },
            { text: 'Installation', link: '/n8n/installation' },
            { text: 'Operations Reference', link: '/n8n/operations' },
            { text: 'Templates Hub', link: '/templates/' }
          ]
        }
      ]
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/DevdeskApp' }
    ],
    search: {
      provider: 'local'
    },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 DevDeskApp Community. All rights reserved.'
    }
  }
})
