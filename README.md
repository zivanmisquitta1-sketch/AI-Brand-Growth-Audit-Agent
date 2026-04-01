# AI Brand Growth Audit Agent

The AI Brand Growth Audit Agent is a powerful tool designed for D2C brands, evaluating their digital presence, SEO, CRO, paid marketing readiness, and social trust. Using an AI-driven approach, it scrapes data from brand websites and uses advanced LLM capabilities to score and provide actionable insights.

![Deployment Status](https://img.shields.io/badge/Deployed_on-Netlify-blue?logo=netlify) 
![Live App](https://img.shields.io/badge/Live-https%3A%2F%2Fai--brand--audit--agent.netlify.app-success)

## 🚀 Live Demo
Access the fully deployed application here: **[AI Brand Growth Audit Agent](https://ai-brand-audit-agent.netlify.app)**

## 🛠️ Tech Stack & Architecture

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **UI & Styling**: [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/)
- **Animations & Icons**: [Framer Motion](https://www.framer.com/motion/), [Lucide React](https://lucide.dev/)
- **AI & Integrations**:
  - **LLM**: Meta's `llama-3.1-8b-instant` via the **[Groq SDK](https://groq.com/)** (Ensuring fast, high-quality, predictable JSON parsing).
  - **Scraping**: `firecrawl-js` by Mendable to crawl brand pages efficiently.
- **Reporting**: PDF generation powered by `@react-pdf/renderer`
- **Hosting**: Netlify Edge Functions & SSR hosting.

## ✨ Core Features

1. **6-Step Deep Brand Audit Framework**:
   * Fix the Foundation
   * Make Paid Marketing Predictable
   * Build a Content Engine
   * Strengthen Website to Convert Traffic
   * Retain Customers to Improve Profitability
   * Build Brand Demand & Trust through Social Media
2. **Real-time AI Streams**: Utilizes server-sent events to safely stream analysis for each framework stage to the frontend, preventing connection loss and timeouts.
3. **Automated Reports**: Dynamic PDF Generation at the completion of an audit for agencies and brands.
4. **Resilient Handling**: Retry logic with exponential backoff for Groq API limits, error boundaries, and scalable error reporting.

## 📝 Recent Improvements & Changelog

- **Model Optimization**: Migrated analysis LLM from `llama-3.3-70b-versatile` to `llama-3.1-8b-instant` for faster localized throughput limits and generation speed.
- **UX & Accessibility**: Upgraded form placeholders, improved accessibility, and introduced quick navigation back to the Landing area.
- **Improved Stream Connection**: Patched the `/api/audit/start` and client-side handling to ensure seamless connection updates without hanging up the UI.
- **Production Deployment Fixed**: Solved Netlify Edge 404 deployment misconfigurations by enforcing `--build` flags for proper API-route packaging.
- **Ideation Environments**: Properly hooked up *Netlify MCP*, *GitHub MCP*, *Supabase MCP*, and *Context7* for local development context injection.

## 💻 Getting Started locally

1. **Clone the repository:**
   ```bash
   git clone <your-repo>
   cd AI-Brand-Growth-Audit-Agent
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` or `.env.local` file with the required keys:
   ```env
   FIRECRAWL_API_KEY=your_mendable_firecrawl_api_key
   GROQ_API_KEY=your_groq_api_key
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open** `http://localhost:3000` to view it in the browser!

## ⚙️ Deployment

This project defaults to deployment on Netlify, taking full advantage of serverless deployments for API routing. To deploy:
```bash
npx netlify deploy --build --prod
```

## 📜 License
*Proprietary project. Do not distribute without permission.*
