# Vaibhav Silks — Backend API

Express + MongoDB + TypeScript backend for **Vaibhav Silks** (B2B Woven Fabric Manufacturer & Exporter, Surat, India).

## Setup

1. Copy `.env.example` to `.env` and set `MONGODB_URI`, `JWT_SECRET`, and SMTP credentials.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed initial data (13 fabric categories, 7 finished products, 5 regional pages, global settings, default super admin):
   ```bash
   npm run seed
   ```
4. Run development server:
   ```bash
   npm run dev
   ```
