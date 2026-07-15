import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

app.use('*', logger(console.log));
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "x-admin-password"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

const ADMIN_PASSWORD = "KnightAdmin2024";

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function isAdmin(c: any): boolean {
  return c.req.header("x-admin-password") === ADMIN_PASSWORD;
}

function adminOnly(c: any) {
  if (!isAdmin(c)) {
    return c.json({ error: "Unauthorized: admin access required" }, 401);
  }
  return null;
}

// ─── Health ────────────────────────────────────────────────
app.get("/make-server-eae7f265/health", (c) => c.json({ status: "ok" }));

// ─── Admin Login ───────────────────────────────────────────
app.post("/make-server-eae7f265/admin/login", async (c) => {
  try {
    const { password } = await c.req.json();
    if (password === ADMIN_PASSWORD) return c.json({ success: true });
    return c.json({ success: false, error: "Invalid password" }, 401);
  } catch (e) {
    return c.json({ error: "Login error: " + String(e) }, 500);
  }
});

// ─── PORTFOLIO (public read, admin write) ──────────────────
app.get("/make-server-eae7f265/portfolio", async (c) => {
  try {
    const items = await kv.getByPrefix("portfolio:");
    const sorted = items.sort((a: any, b: any) => (a.order ?? 999) - (b.order ?? 999));
    return c.json({ data: sorted });
  } catch (e) {
    return c.json({ error: "Error fetching portfolio: " + String(e) }, 500);
  }
});

app.post("/make-server-eae7f265/portfolio", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    const body = await c.req.json();
    const id = generateId();
    const item = {
      id,
      title: body.title || "",
      category: body.category || "Web Design",
      description: body.description || "",
      image: body.image || "",
      clientName: body.clientName || "",
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      tags: Array.isArray(body.tags) ? body.tags : [],
      results: body.results || "",
      externalLink: body.externalLink || "",
      featured: !!body.featured,
      order: Number(body.order) || 99,
      createdAt: new Date().toISOString()
    };
    await kv.set(`portfolio:${id}`, item);
    return c.json({ data: item });
  } catch (e) {
    return c.json({ error: "Error creating portfolio item: " + String(e) }, 500);
  }
});

app.put("/make-server-eae7f265/portfolio/:id", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`portfolio:${id}`);
    if (!existing) return c.json({ error: "Portfolio item not found" }, 404);
    const updated = { ...existing, ...body, id, updatedAt: new Date().toISOString() };
    await kv.set(`portfolio:${id}`, updated);
    return c.json({ data: updated });
  } catch (e) {
    return c.json({ error: "Error updating portfolio item: " + String(e) }, 500);
  }
});

app.delete("/make-server-eae7f265/portfolio/:id", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    await kv.del(`portfolio:${c.req.param("id")}`);
    return c.json({ success: true });
  } catch (e) {
    return c.json({ error: "Error deleting portfolio item: " + String(e) }, 500);
  }
});

// ─── REVIEWS (public read, ADMIN ONLY write) ───────────────
app.get("/make-server-eae7f265/reviews", async (c) => {
  try {
    const items = await kv.getByPrefix("review:");
    const sorted = items.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return c.json({ data: sorted });
  } catch (e) {
    return c.json({ error: "Error fetching reviews: " + String(e) }, 500);
  }
});

// Admin-only: create review
app.post("/make-server-eae7f265/reviews", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    const body = await c.req.json();
    const id = generateId();
    const item = {
      id,
      name: body.name || "",
      company: body.company || "",
      photo: body.photo || "",
      rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
      text: body.text || "",
      featured: body.featured !== false,
      createdAt: new Date().toISOString()
    };
    await kv.set(`review:${id}`, item);
    return c.json({ data: item });
  } catch (e) {
    return c.json({ error: "Error creating review: " + String(e) }, 500);
  }
});

// Admin-only: update review
app.put("/make-server-eae7f265/reviews/:id", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`review:${id}`);
    if (!existing) return c.json({ error: "Review not found" }, 404);
    const updated = { ...existing, ...body, id, updatedAt: new Date().toISOString() };
    await kv.set(`review:${id}`, updated);
    return c.json({ data: updated });
  } catch (e) {
    return c.json({ error: "Error updating review: " + String(e) }, 500);
  }
});

// Admin-only: delete review
app.delete("/make-server-eae7f265/reviews/:id", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    await kv.del(`review:${c.req.param("id")}`);
    return c.json({ success: true });
  } catch (e) {
    return c.json({ error: "Error deleting review: " + String(e) }, 500);
  }
});

// ─── SERVICES (public read, admin write) ───────────────────
app.get("/make-server-eae7f265/services", async (c) => {
  try {
    const items = await kv.getByPrefix("service:");
    const sorted = items.sort((a: any, b: any) => (a.order ?? 999) - (b.order ?? 999));
    return c.json({ data: sorted });
  } catch (e) {
    return c.json({ error: "Error fetching services: " + String(e) }, 500);
  }
});

app.post("/make-server-eae7f265/services", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    const body = await c.req.json();
    const id = generateId();
    const item = {
      id,
      title: body.title || "",
      description: body.description || "",
      image: body.image || "",
      icon: body.icon || "Sparkles",
      features: Array.isArray(body.features) ? body.features : [],
      pricing: body.pricing || "",
      order: Number(body.order) || 99,
      active: body.active !== false,
      createdAt: new Date().toISOString()
    };
    await kv.set(`service:${id}`, item);
    return c.json({ data: item });
  } catch (e) {
    return c.json({ error: "Error creating service: " + String(e) }, 500);
  }
});

app.put("/make-server-eae7f265/services/:id", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`service:${id}`);
    if (!existing) return c.json({ error: "Service not found" }, 404);
    const updated = { ...existing, ...body, id, updatedAt: new Date().toISOString() };
    await kv.set(`service:${id}`, updated);
    return c.json({ data: updated });
  } catch (e) {
    return c.json({ error: "Error updating service: " + String(e) }, 500);
  }
});

app.delete("/make-server-eae7f265/services/:id", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    await kv.del(`service:${c.req.param("id")}`);
    return c.json({ success: true });
  } catch (e) {
    return c.json({ error: "Error deleting service: " + String(e) }, 500);
  }
});

// ─── CONTACT (public submit, admin read/manage) ────────────
app.post("/make-server-eae7f265/contact", async (c) => {
  try {
    const body = await c.req.json();
    if (!body.name || !body.email || !body.message) {
      return c.json({ error: "Missing required fields: name, email, message" }, 400);
    }
    const id = generateId();
    const item = {
      id,
      name: body.name,
      email: body.email,
      phone: body.phone || "",
      dialCode: body.dialCode || "",
      service: body.service || "",
      message: body.message,
      status: "new",
      createdAt: new Date().toISOString()
    };
    await kv.set(`contact:${id}`, item);
    return c.json({ data: item });
  } catch (e) {
    return c.json({ error: "Error saving contact submission: " + String(e) }, 500);
  }
});

app.get("/make-server-eae7f265/contact", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    const items = await kv.getByPrefix("contact:");
    const sorted = items.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return c.json({ data: sorted });
  } catch (e) {
    return c.json({ error: "Error fetching contacts: " + String(e) }, 500);
  }
});

app.put("/make-server-eae7f265/contact/:id", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`contact:${id}`);
    if (!existing) return c.json({ error: "Contact not found" }, 404);
    const updated = { ...existing, ...body, id };
    await kv.set(`contact:${id}`, updated);
    return c.json({ data: updated });
  } catch (e) {
    return c.json({ error: "Error updating contact: " + String(e) }, 500);
  }
});

app.delete("/make-server-eae7f265/contact/:id", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    await kv.del(`contact:${c.req.param("id")}`);
    return c.json({ success: true });
  } catch (e) {
    return c.json({ error: "Error deleting contact: " + String(e) }, 500);
  }
});

// ─── STATS (public read, admin write) ─────────────────────
app.get("/make-server-eae7f265/stats", async (c) => {
  try {
    const stats = await kv.get("stats:main") || { projects: "20+", clients: "10+", years: "3+", satisfaction: "100%" };
    return c.json({ data: stats });
  } catch (e) {
    return c.json({ error: "Error fetching stats: " + String(e) }, 500);
  }
});

app.put("/make-server-eae7f265/stats", async (c) => {
  const guard = adminOnly(c); if (guard) return guard;
  try {
    const body = await c.req.json();
    await kv.set("stats:main", body);
    return c.json({ data: body });
  } catch (e) {
    return c.json({ error: "Error updating stats: " + String(e) }, 500);
  }
});

// ─── SEED INITIAL DATA ─────────────────────────────────────
app.post("/make-server-eae7f265/seed", async (c) => {
  try {
    const existing = await kv.getByPrefix("portfolio:");
    if (existing.length === 0) {
      const portfolioItems = [
        {
          id: generateId(), title: "Takumi Halal Mart", category: "Social Media",
          description: "Comprehensive social media marketing and branding campaign for a premium halal supermarket chain.",
          image: "https://images.unsplash.com/photo-1683721003111-070bcc053d8b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080",
          clientName: "Takumi Halal Mart", gallery: [], tags: ["Social Media", "Branding", "Content Creation"],
          results: "350% social engagement increase", externalLink: "", featured: true, order: 1, createdAt: new Date().toISOString()
        },
        {
          id: generateId(), title: "Chicken Shop Promotion", category: "Branding",
          description: "High-impact promotional campaign with stunning graphics and advertising materials for local restaurant.",
          image: "https://images.unsplash.com/photo-1770591060040-25fd7d6a4c1f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080",
          clientName: "Local Restaurant", gallery: [], tags: ["Graphic Design", "Advertising", "Print"],
          results: "250% foot traffic increase", externalLink: "", featured: true, order: 2, createdAt: new Date().toISOString()
        },
        {
          id: generateId(), title: "Knight Graphics Website", category: "Web Design",
          description: "Premium luxury website development with advanced animations and modern technology stack.",
          image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080",
          clientName: "Knight Graphics", gallery: [], tags: ["Web Development", "UI/UX", "React"],
          results: "World-class digital presence", externalLink: "", featured: true, order: 3, createdAt: new Date().toISOString()
        }
      ];
      for (const item of portfolioItems) await kv.set(`portfolio:${item.id}`, item);
    }

    const existingRevs = await kv.getByPrefix("review:");
    if (existingRevs.length === 0) {
      const reviews = [
        { id: generateId(), name: "David Martinez", company: "TechCorp International", photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100", rating: 5, text: "Knight Graphics transformed our brand identity completely. The team's creativity and professionalism exceeded all expectations.", featured: true, createdAt: new Date().toISOString() },
        { id: generateId(), name: "Sarah Johnson", company: "Luxe Fashion", photo: "https://images.unsplash.com/photo-1494790108755-2616b612c5e7?w=100", rating: 5, text: "Outstanding work on our website and social media. Our engagement rates have tripled since working with Knight Graphics.", featured: true, createdAt: new Date().toISOString() },
        { id: generateId(), name: "Michael Chen", company: "Global Ventures", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", rating: 5, text: "The packaging design they created for our product line is absolutely stunning. Sales have increased by 150%!", featured: true, createdAt: new Date().toISOString() }
      ];
      for (const r of reviews) await kv.set(`review:${r.id}`, r);
    }

    const existingSvcs = await kv.getByPrefix("service:");
    if (existingSvcs.length === 0) {
      const services = [
        { title: "Website Development", description: "Custom websites that drive conversions and elevate your brand presence online.", image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080", icon: "Code", features: ["Responsive & Mobile-First Design", "E-Commerce Solutions", "Custom CMS Development", "SEO Optimization", "Performance Optimization"], pricing: "", order: 1, active: true },
        { title: "Social Media Management", description: "Strategic content creation and management that engages and converts your target audience.", image: "https://images.unsplash.com/photo-1683721003111-070bcc053d8b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080", icon: "Megaphone", features: ["Content Strategy & Planning", "Daily Posting & Engagement", "Social Media Advertising", "Analytics & Reporting", "Community Management"], pricing: "", order: 2, active: true },
        { title: "Branding & Logo Design", description: "Memorable brand identities that stand out in the market and resonate with your audience.", image: "https://images.unsplash.com/photo-1770591060040-25fd7d6a4c1f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080", icon: "Palette", features: ["Logo Design & Variations", "Brand Identity Systems", "Brand Guidelines", "Business Card Design", "Stationery Design"], pricing: "", order: 3, active: true },
        { title: "Printing Solutions", description: "Premium quality printing services for all your business and marketing materials.", image: "https://images.unsplash.com/photo-1503694978374-8a2fa686963a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080", icon: "Printer", features: ["Business Cards & Flyers", "Brochures & Catalogs", "Posters & Banners", "Letterheads & Envelopes", "Large Format Printing"], pricing: "", order: 4, active: true },
        { title: "Packaging Design", description: "Eye-catching packaging solutions that make your products irresistible on the shelf.", image: "https://images.unsplash.com/photo-1617825295690-28ae56c56135?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080", icon: "Package", features: ["Product Packaging", "Label Design", "Box & Container Design", "Custom Packaging Solutions", "Eco-Friendly Options"], pricing: "", order: 5, active: true },
        { title: "Promotional Videos", description: "Compelling video content that tells your brand story and captivates your audience.", image: "https://images.unsplash.com/photo-1528109966604-5a6a4a964e8d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080", icon: "Video", features: ["Corporate Videos", "Product Demonstrations", "Social Media Videos", "Animated Explainers", "Video Editing & Post-Production"], pricing: "", order: 6, active: true },
        { title: "Billing & POS Systems", description: "Streamlined digital solutions for modern businesses to manage sales and inventory.", image: "https://images.unsplash.com/photo-1626785774573-4b799315345d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080", icon: "CreditCard", features: ["Custom POS Solutions", "Inventory Management", "Sales Analytics", "Cloud-Based Systems", "Multi-Location Support"], pricing: "", order: 7, active: true }
      ];
      for (const s of services) { const id = generateId(); await kv.set(`service:${id}`, { id, ...s, createdAt: new Date().toISOString() }); }
    }

    const stats = await kv.get("stats:main");
    if (!stats) await kv.set("stats:main", { projects: "20+", clients: "10+", years: "3+", satisfaction: "100%" });

    return c.json({ success: true, message: "Data seeded successfully" });
  } catch (e) {
    return c.json({ error: "Seed error: " + String(e) }, 500);
  }
});

Deno.serve(app.fetch);
