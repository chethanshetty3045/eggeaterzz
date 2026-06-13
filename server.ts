import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";

// Load products
const productsPath = path.resolve(process.cwd(), "products.json");
let products: any[] = [];
try {
  const productsData = fs.readFileSync(productsPath, "utf-8");
  products = JSON.parse(productsData);
} catch (error) {
  console.error("Error loading products.json:", error);
}

// Helper to load orders
const ordersFilePath = path.resolve(process.cwd(), "data", "orders.json");
function loadOrders(): any[] {
  try {
    if (fs.existsSync(ordersFilePath)) {
      const data = fs.readFileSync(ordersFilePath, "utf-8");
      const parsed = JSON.parse(data);
      return parsed.orders || [];
    }
  } catch (error) {
    console.error("Error reading orders.json:", error);
  }
  return [];
}

// Helper to save orders
function saveOrders(orders: any[]) {
  try {
    const parentDir = path.dirname(ordersFilePath);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    fs.writeFileSync(ordersFilePath, JSON.stringify({ orders }, null, 2), "utf-8");
    
    // Mirror to public directory if possible
    const publicOrdersPath = path.resolve(process.cwd(), "public", "orders.json");
    const publicDir = path.dirname(publicOrdersPath);
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    fs.writeFileSync(publicOrdersPath, JSON.stringify({ orders }, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving orders:", error);
  }
}

// Helper to send email or log
async function notifyOrder(order: any) {
  const alertLine = `[ORDER] ID: ${order.id} | Name: ${order.customer.name} | Phone: ${order.customer.phone} | Total: ₹${order.total} | Items: ${order.items.map((i: any) => `${i.quantity} x ${i.name}`).join(", ")} | Time: ${new Date().toISOString()}\n`;
  try {
    fs.appendFileSync(path.resolve(process.cwd(), "order_alerts.log"), alertLine);
  } catch (err) {
    console.error("Error writing to order_alerts.log:", err);
  }

  // Attempt Email Notification if configuration exists
  const configPath = path.resolve(process.cwd(), "data", "email_config.json");
  if (fs.existsSync(configPath)) {
    try {
      const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      if (config && config.user && config.pass) {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: config.user,
            pass: config.pass,
          },
        });

        const itemsStr = order.items
          .map((item: any) => `- ${item.name}: ${item.quantity} pack(s) (₹${item.price} each)`)
          .join("\n");

        const mailOptions = {
          from: `"Egg Eaterzzzz Orders" <${config.user}>`,
          to: "chethanshetty3054@gmail.com",
          subject: `🥚 New Egg Order: ${order.id} - ${order.customer.name}`,
          text: `New order confirmed!

Order ID: ${order.id}
Customer Name: ${order.customer.name}
Phone: ${order.customer.phone}
Address: ${order.customer.address}
Notes: ${order.customer.notes || "None"}

Items Ordered:
${itemsStr}

Tally:
Subtotal: ₹${order.subtotal}
Market Total: ₹${order.marketTotal}
Savings: ₹${order.savings}
Delivery Charge: ₹${order.deliveryCharge}
Total To Pay (COD): ₹${order.total}

Thank you, Shetty's Farm!
`,
        };

        await transporter.sendMail(mailOptions);
        console.log(`[Email] Success for order ${order.id}`);
      }
    } catch (emailErr) {
      console.error("Failed to send order email:", emailErr);
    }
  }
}

function synthesizeCluckWav() {
  const sampleRate = 8000;
  const duration = 3.0;
  const numSamples = Math.floor(sampleRate * duration);
  const dataSize = numSamples;
  const fileSize = 44 - 8 + dataSize;

  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(fileSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 1 * 1, 28);
  header.writeUInt16LE(1, 32);
  header.writeUInt16LE(8, 34); // 8-bit
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  const samples = Buffer.alloc(numSamples);
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let val = 0;

    if (t >= 0.2 && t <= 0.35) {
      const dt = t - 0.2;
      const freq = 380 - 200 * (dt / 0.15);
      val = Math.sin(2 * Math.PI * freq * dt) * Math.exp(-25 * dt);
    } else if (t >= 0.4 && t <= 0.55) {
      const dt = t - 0.4;
      const freq = 400 - 220 * (dt / 0.15);
      val = 1.2 * Math.sin(2 * Math.PI * freq * dt) * Math.exp(-25 * dt);
    } else if (t >= 0.8 && t <= 0.95) {
      const dt = t - 0.8;
      const freq = 350 - 150 * (dt / 0.15);
      val = 0.9 * Math.sin(2 * Math.PI * freq * dt) * Math.exp(-20 * dt);
    } else if (t >= 1.4 && t <= 1.55) {
      const dt = t - 1.4;
      const freq = 300 - 100 * (dt / 0.15);
      val = 0.6 * Math.sin(2 * Math.PI * freq * dt) * Math.exp(-15 * dt);
    }

    const sample = Math.floor(val * 110 + 128);
    samples[i] = Math.max(0, Math.min(255, sample));
  }

  const fileCont = Buffer.concat([header, samples]);
  const p1 = path.resolve(process.cwd(), "public", "audio", "hen-cluck.wav");
  const p2 = path.resolve(process.cwd(), "public", "hen-cluck.wav");

  try {
    fs.mkdirSync(path.dirname(p1), { recursive: true });
    fs.writeFileSync(p1, fileCont);
    fs.writeFileSync(p2, fileCont);
    console.log("Synthesized cluck sound to public/audio/hen-cluck.wav & public/hen-cluck.wav");
  } catch (err) {
    console.error("Failed to synthesize WAV sound:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Ensure directories and synthesized WAV files exist
  synthesizeCluckWav();

  app.use(express.json());

  // API - Get orders list
  app.get("/api/orders", (req, res) => {
    const orders = loadOrders();
    res.json({ orders });
  });

  // Fallback direct JSON path
  app.get("/orders.json", (req, res) => {
    const orders = loadOrders();
    res.json({ orders });
  });

  // API - POST order
  app.post("/api/orders", async (req, res) => {
    try {
      const { customer, items } = req.body;

      if (!customer || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Invalid order data fields." });
      }

      const { name, phone, address, notes } = customer;
      if (!name || typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({ error: "Customer name is required." });
      }

      // Phone check: 10 digit regex
      const phoneClean = (phone || "").toString().replace(/\D/g, "");
      if (phoneClean.length !== 10) {
        return res.status(400).json({ error: "Please enter a valid 10-digit phone number." });
      }

      if (!address || typeof address !== "string" || address.trim() === "") {
        return res.status(400).json({ error: "Delivery address is required." });
      }

      // Recalculate and validate server-side values to reject tampered data
      let subsubtotal = 0;
      let marketTotal = 0;
      const orderItems: any[] = [];

      for (const reqItem of items) {
        const prod = products.find((p) => p.id === reqItem.productId);
        if (!prod) {
          return res.status(400).json({ error: `Product ID '${reqItem.productId}' not found in Shetty's Farm catalog.` });
        }

        const qty = parseInt(reqItem.quantity || 0, 10);
        if (isNaN(qty) || qty <= 0) {
          return res.status(400).json({ error: `Invalid quantity for product: ${prod.name}` });
        }

        const itemSubtotal = prod.price * qty;
        const itemMarketSubtotal = prod.mrp * qty;
        subsubtotal += itemSubtotal;
        marketTotal += itemMarketSubtotal;

        orderItems.push({
          productId: prod.id,
          name: prod.name,
          eggs: prod.eggs,
          price: prod.price,
          mrp: prod.mrp,
          quantity: qty,
          subtotal: itemSubtotal
        });
      }

      const deliveryCharge = subsubtotal >= 500 ? 0 : 40;
      const total = subsubtotal + deliveryCharge;
      const savings = marketTotal - subsubtotal;

      // Generate ID: SF-YYYYMMDD-HHMMSS-xxxx (random 4 char alphanumeric)
      const now = new Date();
      const pad = (num: number) => num.toString().padStart(2, "0");
      const dateStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
      const timeStr = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const randomId = Math.random().toString(36).substring(2, 6).toUpperCase();
      const orderId = `SF-${dateStr}-${timeStr}-${randomId}`;

      const newOrder = {
        id: orderId,
        status: "confirmed",
        customer: {
          name: name.trim(),
          phone: phoneClean,
          address: address.trim(),
          notes: (notes || "").trim()
        },
        items: orderItems,
        subtotal: subsubtotal,
        deliveryCharge,
        marketTotal,
        savings,
        total,
        createdAt: now.toISOString()
      };

      // Persistence
      const databaseOrders = loadOrders();
      databaseOrders.push(newOrder);
      saveOrders(databaseOrders);

      // Notification (email & log)
      await notifyOrder(newOrder);

      return res.status(201).json(newOrder);
    } catch (err: any) {
      console.error("Error processing order:", err);
      return res.status(500).json({ error: "Server experienced an issue processing your fresh eggs order. Please try again." });
    }
  });

  // Serve static UI elements / compiled app
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Egg Eaterzzzz Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
