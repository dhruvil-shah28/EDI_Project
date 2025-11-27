import { Hono } from "hono";
import { cors } from "hono/cors";
import { zValidator } from "@hono/zod-validator";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";
import { CreateOpportunitySchema, OpportunityFiltersSchema } from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Auth routes
app.get('/api/oauth/google/redirect_url', async (c) => {
  const redirectUrl = await getOAuthRedirectUrl('google', {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

app.get('/api/logout', async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === 'string') {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Opportunity routes
app.get("/api/opportunities", zValidator("query", OpportunityFiltersSchema), async (c) => {
  const { category, organization_type, location, is_remote, search } = c.req.valid("query");
  
  let query = "SELECT * FROM opportunities WHERE 1=1";
  const params: unknown[] = [];
  
  if (category) {
    query += " AND category = ?";
    params.push(category);
  }
  
  if (organization_type) {
    query += " AND organization_type = ?";
    params.push(organization_type);
  }
  
  if (location) {
    query += " AND (location LIKE ? OR is_remote = 1)";
    params.push(`%${location}%`);
  }
  
  if (is_remote !== undefined) {
    query += " AND is_remote = ?";
    params.push(is_remote ? 1 : 0);
  }
  
  if (search) {
    query += " AND (title LIKE ? OR description LIKE ? OR organization_name LIKE ?)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  
  query += " ORDER BY is_featured DESC, created_at DESC LIMIT 50";
  
  const { results } = await c.env.DB.prepare(query).bind(...params).all();
  return c.json(results);
});

app.get("/api/opportunities/:id", async (c) => {
  const id = c.req.param("id");
  
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM opportunities WHERE id = ?"
  ).bind(id).all();
  
  if (results.length === 0) {
    return c.json({ error: "Opportunity not found" }, 404);
  }
  
  return c.json(results[0]);
});

app.post("/api/opportunities", authMiddleware, zValidator("json", CreateOpportunitySchema), async (c) => {
  const data = c.req.valid("json");
  
  const { success } = await c.env.DB.prepare(`
    INSERT INTO opportunities (
      title, description, category, organization_name, organization_type,
      location, deadline, application_url, requirements, prize_amount,
      is_remote, is_featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    data.title,
    data.description,
    data.category,
    data.organization_name,
    data.organization_type,
    data.location || null,
    data.deadline || null,
    data.application_url || null,
    data.requirements || null,
    data.prize_amount || null,
    data.is_remote ? 1 : 0,
    data.is_featured ? 1 : 0
  ).run();
  
  if (!success) {
    return c.json({ error: "Failed to create opportunity" }, 500);
  }
  
  return c.json({ success: true }, 201);
});

export default app;
