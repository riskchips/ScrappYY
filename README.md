# ScrappYY by riskchips

Universal Intelligent Extraction Engine

Advanced request-based scraping system for:
- Ecommerce
- Blogs
- Dashboards
- Portfolios
- Forums
- Social Pages
- Documentation Sites
- APIs
- Generic Websites

Built for semantic extraction, intelligent clustering, structured analysis, and automated JSON reporting.

---

# Features

- Intelligent entity extraction
- Product detection
- API endpoint discovery
- Metadata extraction
- JSON-LD parsing
- DOM pattern clustering
- Technology detection
- Raw HTML analysis
- Localhost scraping API
- Session-based shell
- Request-based scraping
- Automatic report generation
- Advanced terminal shell
- Pattern similarity detection
- Multi-website compatibility
- High-speed extraction pipeline

---

# Installation

```bash
npm install
```

---

# Start

```bash
node main.js
```

---

# Command Center

## Scrape URL

```bash
scrape https://arnabdev.space
```

Starts the extraction pipeline.

Detects:
- Products
- APIs
- Metadata
- Technologies
- Patterns
- JSON-LD
- Endpoints

Automatically saves report inside:

```bash
output/reports/
```

---

# Direct URL Input

Instead of typing scrape:

```bash
https://arnabdev.space
```

ScrappYY automatically starts scraping.

---

# Commands

## commands

Shows all available commands.

```bash
commands
```

---

## products

Shows extracted entities/products.

```bash
products
```

Extracts:
- Product title
- Price
- Rating
- Image
- Raw text

---

## inspect

Inspect a specific entity.

```bash
inspect 1
```

Returns full extracted JSON for that entity.

---

## metadata

Extracted page metadata.

```bash
metadata
```

Includes:
- Title
- Description
- Keywords
- Canonical URL

---

## patterns

DOM clustering and semantic pattern analysis.

```bash
patterns
```

Detects:
- Similar components
- Repeating structures
- Content blocks
- Card layouts
- Dynamic containers

---

## endpoints

Extracts all discovered URLs/endpoints.

```bash
endpoints
```

Finds:
- APIs
- External links
- JSON endpoints
- GraphQL endpoints
- Internal URLs

---

## apis

Shows detected API-related endpoints.

```bash
apis
```

Detects:
- REST APIs
- GraphQL
- JSON feeds
- Backend endpoints

---

## jsonld

Extracts structured schema data.

```bash
jsonld
```

Supports:
- Product schema
- Article schema
- Organization schema
- Breadcrumb schema
- FAQ schema

---

## tech

Framework and technology detection.

```bash
tech
```

Detects:
- React
- Next.js
- Vue
- Angular
- Tailwind
- Generic frameworks

---

## stats

Execution metrics.

```bash
stats
```

Includes:
- DOM nodes
- Links
- Images
- Scripts
- Forms
- Memory usage
- Extraction duration

---

## history

Shell command history.

```bash
history
```

---

## export json

Exports current session.

```bash
export json
```

---

## serve

Starts localhost API.

```bash
serve
```

API endpoint:

```bash
GET http://localhost:3000/scrape?url=https://arnabdev.space
```

Returns:
- Full extraction JSON
- Products
- Metadata
- APIs
- Patterns
- Stats

---

## raw

Shows raw HTML preview.

```bash
raw
```

---

## clear

Clears terminal.

```bash
clear
```

---

## reset

Resets current scrape session.

```bash
reset
```

---

## exit

Closes shell.

```bash
exit
```

---

# Extraction Types

ScrappYY supports multiple extraction systems.

---

# Product Extraction

Automatically detects:
- Product titles
- Prices
- Ratings
- Images
- Links
- Variants
- Containers

Works on:
- Amazon
- Flipkart
- Shopify
- Ecommerce stores
- Marketplaces

---

# Semantic Pattern Detection

Analyzes:
- Repeating DOM structures
- Similar card layouts
- Dynamic content containers
- Content clusters
- Component trees

Useful for:
- AI training
- Dataset generation
- Reverse engineering
- Structure analysis

---

# Metadata Extraction

Extracts:
- SEO tags
- OpenGraph
- Twitter metadata
- Canonical URLs
- Meta descriptions

---

# JSON-LD Parsing

Parses:
- Structured schemas
- Product data
- FAQ schema
- Article schema
- Organization schema

---

# API Discovery

Discovers:
- REST endpoints
- JSON endpoints
- GraphQL
- Internal APIs
- Fetch/XHR patterns

---

# Technology Detection

Detects frontend frameworks:
- React
- Next.js
- Vue
- Angular
- Tailwind
- Generic SPA frameworks

---

# Reports

Reports are automatically saved.

Location:

```bash
output/reports/
```

Format:

```json
{
    "url": "",
    "metadata": {},
    "products": [],
    "patterns": [],
    "apis": [],
    "jsonld": [],
    "stats": {}
}
```

---

# Error Handling

ScrappYY handles:
- Invalid domains
- Timeouts
- Connection refused
- HTTP 403
- HTTP 404
- Rate limits
- SSL failures
- Invalid URLs
- Empty pages

---

# Supported Websites

Supports:
- Ecommerce
- Blogs
- Forums
- Dashboards
- Documentation
- Portfolio sites
- Landing pages
- Generic websites

---

# Performance

- Request-based
- No browser automation
- Lightweight
- Fast extraction
- Low memory usage
- Multi-pattern detection

---

# Example

```bash
scrape https://www.flipkart.com/search?q=iphone
```

Then:

```bash
products
```

```bash
patterns
```

```bash
stats
```

```bash
apis
```

---

# Architecture

ScrappYY uses:
- Axios
- Cheerio
- Express
- Semantic extraction
- Pattern clustering
- Intelligent analysis

No Playwright.
No Puppeteer.
No browser overhead.

---

# Output

Everything is converted into structured JSON.

Useful for:
- AI pipelines
- Data mining
- Reverse engineering
- Dataset generation
- Automation
- Research
- Monitoring

---

# ScrappYY

Built by riskchips