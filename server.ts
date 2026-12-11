import dns from "dns";
dns.setDefaultResultOrder("ipv4first");

import express from "express";
import path from "path";
import fs from "fs";

import { db, pool } from "./src/db/index.js";
import { users } from "./src/db/schema.js";

import authRouter from "./src/routes/auth.js";
import devRouter from "./src/routes/dev.js";
import itinerariesRouter from "./src/routes/itineraries.js";
import chatRouter from "./src/routes/chat.js";
import aiRouter from "./src/routes/ai.js";
import adminRouter from "./src/routes/admin.js";
import referralRouter from "./src/routes/referral.js";
import planAccessRouter from "./src/routes/planAccess.js";
import stripeRouter from "./src/routes/stripe.js";
import feedbacksRouter from "./src/routes/feedbacks.js";

async function startServer() {
  if (pool) {
    try {
      await pool.query(`
        ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT TRUE;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS provider TEXT DEFAULT 'email';
        ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_count INTEGER DEFAULT 0;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_type TEXT DEFAULT 'starter';
        ALTER TABLE users ADD COLUMN IF NOT EXISTS is_lifetime_pro BOOLEAN DEFAULT FALSE;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS is_annual_pro BOOLEAN DEFAULT FALSE;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS annual_expires_at TIMESTAMP;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS active_trip_pass_id INTEGER;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS trial_started_at TIMESTAMP DEFAULT NOW();
        
        ALTER TABLE itineraries ADD COLUMN IF NOT EXISTS pass_purchased BOOLEAN DEFAULT FALSE;
        ALTER TABLE activities ADD COLUMN IF NOT EXISTS type TEXT;

        CREATE TABLE IF NOT EXISTS processed_stripe_sessions (
          session_id TEXT PRIMARY KEY,
          user_id INTEGER NOT NULL,
          plan_type TEXT NOT NULL,
          processed_at TIMESTAMP NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS founders_quota (
          id SERIAL PRIMARY KEY,
          total_limit INTEGER NOT NULL DEFAULT 200,
          sold_units INTEGER NOT NULL DEFAULT 38,
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );

        INSERT INTO founders_quota (id, total_limit, sold_units) 
        VALUES (1, 200, 38)
        ON CONFLICT (id) DO NOTHING;

        CREATE TABLE IF NOT EXISTS referrals (
          id SERIAL PRIMARY KEY,
          referrer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          referred_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          status TEXT DEFAULT 'pending',
          reward_applied BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS referral_invites (
          id SERIAL PRIMARY KEY,
          referrer_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
          invitee_email TEXT NOT NULL,
          referral_code TEXT NOT NULL,
          sent_at TIMESTAMP DEFAULT NOW() NOT NULL,
          UNIQUE(referrer_id, invitee_email)
        );

        CREATE TABLE IF NOT EXISTS promo_coupons (
          id SERIAL PRIMARY KEY,
          code TEXT NOT NULL UNIQUE,
          description TEXT,
          discount_cents INTEGER NOT NULL DEFAULT 1000,
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          usage_count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );

        ALTER TABLE promo_coupons ADD COLUMN IF NOT EXISTS allowed_plans TEXT;

        CREATE TABLE IF NOT EXISTS feedbacks (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
          user_name TEXT,
          user_email TEXT NOT NULL,
          type TEXT NOT NULL DEFAULT 'suggestion',
          subject TEXT NOT NULL,
          message TEXT NOT NULL,
          rating INTEGER,
          itinerary_id INTEGER REFERENCES itineraries(id) ON DELETE SET NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          admin_notes TEXT,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS ai_prompt_logs (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id),
          original_prompt TEXT NOT NULL,
          questions TEXT,
          answers TEXT,
          generated_title TEXT,
          summary TEXT,
          success BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT NOW()
        );

        -- Ensure summary column exists in existing database
        ALTER TABLE ai_prompt_logs ADD COLUMN IF NOT EXISTS summary TEXT;

        -- Ensure role column exists in users table and promote Super Admin
        ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'user';
        UPDATE users SET role = 'superadmin' WHERE id = 1 OR LOWER(TRIM(email)) = 'theoked25@gmail.com';

        -- Auto-populate summary for legacy rows where summary is null
        UPDATE ai_prompt_logs 
        SET summary = CASE 
          WHEN generated_title ILIKE '%Dubrovnik%' THEN 'Dubrovnik: 5 dias na Costa da Croácia com história, muralhas e gastronomia'
          WHEN generated_title ILIKE '%Los Angeles%' THEN 'Los Angeles & Califórnia: 5 dias com praias, cinema e pontos turísticos'
          WHEN generated_title ILIKE '%Paris%' THEN 'Paris: 4 dias com arte, monumentos históricos e bistrôs charmosos'
          WHEN generated_title ILIKE '%Roma%' THEN 'Roma: Roteiro clássico com história antiga e alta culinária italiana'
          WHEN generated_title IS NOT NULL AND generated_title <> '' THEN generated_title
          ELSE SUBSTRING(original_prompt FROM 1 FOR 80)
        END
        WHERE summary IS NULL AND success = true;
      `);
      console.log("Database connection ready & columns verified.");
    } catch (err) {
      console.error("Error during startup DB check:", err);
    }
  }

  const app = express();

  // Em produção o app roda atrás do proxy do Easypanel (1 salto): sem isso o limite de
  // tentativas enxerga o IP do proxy e todos os usuários dividem o mesmo limite.
  if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
  }
  const PORT = 3000;

  // O webhook da Stripe precisa do corpo cru para conferir a assinatura: vem antes do express.json.
  app.use("/api/stripe/webhook", express.raw({ type: "application/json", limit: "1mb" }));
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Health and Diagnostic Routes
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      message: "Servidor online com Postgres suportado!",
    });
  });

  app.get("/api/test-email-status", async (req, res) => {
    const smtpHost = process.env.SMTP_HOST || "smtp.hostinger.com";
    const smtpPort = process.env.SMTP_PORT || "465";
    const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER || "contato@kedgo.pro";
    const hasPass = Boolean(process.env.SMTP_PASS || process.env.SMTP_PASSWORD || process.env.GMAIL_APP_PASSWORD);
    
    res.json({
      status: "ok",
      smtpConfigured: hasPass,
      host: smtpHost,
      port: smtpPort,
      user: smtpUser,
      message: hasPass
        ? "Configurações SMTP detectadas no ambiente. Pronto para envio real."
        : "AVISO: Variável SMTP_PASS (ou SMTP_PASSWORD) não encontrada no Easypanel. Os e-mails estão em modo de simulação no log.",
    });
  });

  app.get("/api/ping-db", async (req, res) => {
    if (!db) {
      return res.status(503).json({
        error: "DATABASE_URL não configurada no painel de Segredos (Settings > Secrets).",
      });
    }

    try {
      const allUsers = await db.select().from(users).limit(1);
      res.json({
        status: "ok",
        message: "Conectado ao PostgreSQL com sucesso!",
        testQuery: allUsers,
      });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ status: "error", error: error.message });
    }
  });

  // Mount Modular Routes
  app.use("/api/auth", authRouter);

  // Rotas de desenvolvimento e simulação de compra ativas EXCLUSIVAMENTE fora de produção
  if (process.env.NODE_ENV !== "production") {
    app.use("/api/dev", devRouter);
  } else {
    app.use("/api/dev", (_req, res) => {
      res.status(404).json({ error: "Endpoint de desenvolvimento desativado em ambiente de produção." });
    });
  }

  app.use("/api/itineraries", itinerariesRouter);
  app.use("/api/messages", chatRouter);
  app.use("/api/chat", chatRouter); // inclui SSE em GET /api/chat/stream/:itineraryId

  app.use("/api/gemini", aiRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api", adminRouter);
  app.use("/api/referral", referralRouter);
  app.use("/api/plan", planAccessRouter);
  app.use("/api/stripe", stripeRouter);
  app.use("/api/feedbacks", feedbacksRouter);

  // Servir arquivos de uploads locais
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  // Serve Frontend / Vite Middleware
  const isProd = process.env.NODE_ENV === "production";
  const distPath = path.join(process.cwd(), "dist");
  const distIndexHtml = path.join(distPath, "index.html");

  if (!isProd || !fs.existsSync(distIndexHtml)) {
    try {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } catch (e) {
      console.warn("Could not start Vite middleware, falling back to static files:", e);
      if (fs.existsSync(distPath)) {
        app.use(express.static(distPath));
        app.get("*", (req, res) => {
          if (fs.existsSync(distIndexHtml)) {
            res.sendFile(distIndexHtml);
          } else {
            res.status(200).send("App is loading...");
          }
        });
      }
    }
  } else {
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      if (fs.existsSync(distIndexHtml)) {
        res.sendFile(distIndexHtml, (err) => {
          if (err && !res.headersSent) {
            res.status(500).send("Erro ao carregar o aplicativo.");
          }
        });
      } else {
        res.status(200).send("App is initializing...");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
