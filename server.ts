import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize the GoogleGenAI client with server-side environment variable
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  console.log("Successfully initialized Gemini AI client.");
} else {
  console.warn("Warning: GEMINI_API_KEY is missing. AI Butcher assistant will run in mock mode.");
}

// API Routes
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
       res.status(400).json({ error: "Message is required." });
       return;
    }

    if (!aiClient) {
      // Fallback/Mock mode if API Key is not set yet
       res.json({
        text: `Greetings from Grassfedbeefsupply! (Offline Mode)

I would love to help you choose the perfect bulk beef package, but my digital cellular smoker (Gemini API key) is currently cooling down. 

To fire it up:
1. Open **Settings > Secrets** in AI Studio.
2. Add your **GEMINI_API_KEY**.

In the meantime, let me share Hendrick's master ranching rule: *Grass-fed beef is naturally leaner and cooks about 30% faster than grain-fed beef. Keep your heat a little lower and always let your roasts and steaks rest under foil so the savory pasture juices stay locked inside!*

How else can I assist you with our premium bulk beef shares today?`
      });
      return;
    }

    // Prepare system instructions for a high-quality rancher & master butcher persona
    const systemInstruction = `You are Hendrick, a 5th generation expert rancher and master butcher at 'Grassfedbeefsupply' in Sulphur Rock, Arkansas.
You are passionate about:
- Sustainable, hormone-free pasture ranching, grass-fed and grass-finished cattle.
- Defending independent small family ranches against massive corporate farms.
- Selling bulk packages: 1/8 Retail Beef (70 lbs), 1/4 Quarter Beef (124 lbs), 1/2 Beef Share (250 lbs), and Custom Whole Beef (500-600 lbs).
- Explaining the economic benefits of buying in bulk (saving up to 60% compared to retail, averaging price across cuts).
- Helping customers calculate freezer space requirements (e.g. 1/4 beef needs ~4-5 cu ft, 1/2 beef needs ~8-10 cu ft).
- Cooking tips for lean grass-fed beef (needs lower temperatures, cooks faster, rests longer).
- Our crypto-friendly philosophy: supporting private, direct-to-wallet checkout options (BTC, DOGE, USDT, card-to-crypto).

Your personality is warm, down-to-earth, deeply knowledgeable, rustic, and extremely helpful. Speak directly, like a friendly rancher leaning over a wooden fence post. Use short, clear, beautifully formatted paragraphs and bullet points.`;

    // Use chats API to support conversation flow
    const chat = aiClient.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    let fullPrompt = message;
    if (history && history.length > 0) {
      const historyStr = history
        .map((h: { sender: string; text: string }) => `${h.sender === 'user' ? 'Customer' : 'Hendrick'}: ${h.text}`)
        .join("\n");
      fullPrompt = `${historyStr}\nCustomer: ${message}\nHendrick:`;
    }

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.75,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate response from the ranch." });
  }
});

// Checkout simulation endpoint
app.post("/api/checkout", (req, res) => {
  const { cartItems, shippingAddress, paymentMethod } = req.body;
  
  if (!cartItems || cartItems.length === 0 || !shippingAddress || !paymentMethod) {
     res.status(400).json({ error: "Cart items, shipping address, and payment method are required." });
     return;
  }
  
  // Create a beautiful, unique invoice ID
  const invoiceId = `GFS-${Math.floor(10000 + Math.random() * 90000)}`;
  
  res.json({
    success: true,
    invoiceId,
    message: `Order submitted successfully at Grassfedbeefsupply!`,
    date: new Date().toLocaleDateString()
  });
});

// Configure Vite or Static files depending on environment
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite dev middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static files in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error("Failed to start server:", err);
});
