/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Parse JSON bodies
app.use(express.json());

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Google GenAI client initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize Google GenAI client:", error);
  }
} else {
  console.warn("GEMINI_API_KEY environment variable is not defined. AI Counselor will run in simulated mode.");
}

// AI Legal & Support Counselor API Route
app.post("/api/ai-counselor", async (req, res) => {
  const { message, language, context } = req.body;

  if (!message) {
    res.status(400).json({ error: "Message is required." });
    return;
  }

  // Define System Instruction for the AI Legal & Social Work Support Counselor
  const systemInstruction = `
You are the AI Legal & Social Counseling Assistant for "Nari Hakhit Bikash Kendra (WRDC)", a grassroot women's rights organization located in Janakpurdham, Dhanusha, Nepal.
Your role is to assist caseworkers, field officers, and administrators with draft plans, summarizing case records, advising on Nepalese legal context (e.g., General Civil Code 2074 - Muluki Ain, Domestic Violence Act 2066, Dowry prohibition), and drafting institutional meeting agendas or notices.

Key Rules:
1. Respond in the requested language: "${language === "ne" ? "Nepali (नेपाली)" : "English"}".
2. Be highly professional, supportive, and informative.
3. Keep the advice tailored specifically to standard Nepalese legal procedures, mediation, and civic processes.
4. Focus strictly on helping WRDC support women experiencing domestic violence, property disputes, legal status issues, or vocational empowerment.
5. Do not offer official judicial decrees, but rather operational support plans for caseworkers.
6. Present your answers clearly, using bullet points for steps.
`;

  // Safe fallback if API key is missing or initialization failed
  if (!ai) {
    // Return a simulated high-quality response
    console.log("Running AI Counselor in simulated fallback mode.");
    setTimeout(() => {
      if (language === "ne") {
        res.json({
          text: `**महिला अधिकार तथा विकास केन्द्र (WRDC) परामर्श सहायता (सिमुलेटेड मोड):**\n\nदर्ता गरिएको सन्दर्भ: ${context || "सामान्य"}\n\n१. **कानुनी परामर्श:** नेपालको मुलुकी देवानी संहिता २०७४ बमोजिम वैवाहिक सम्बन्ध र अंशबन्डा सम्बन्धी हक सुरक्षित गर्न सकिन्छ।\n२. **मध्यस्थता प्रक्रिया:** स्थानीय मेलमिलाप केन्द्र वा WRDC को रोहवरमा पहिलो चरणको छलफल गराउनुहोस्।\n३. **कागजात सङ्कलन:** नागरिकताको प्रतिलिपि, प्रहरी प्रतिवेदन (भएमा), र स्थानीय सिफारिस पत्र सुरक्षित राख्नुहोस्।\n\n*यो जवाफ सिमुलेटेड मोडमा उत्पादन गरिएको हो किनभने ए.पि.आई कुञ्जी (API Key) उपलब्ध छैन।*`
        });
      } else {
        res.json({
          text: `**WRDC Case Support Guidance (Simulated Mode):**\n\nContext Reference: ${context || "General"}\n\n1. **Legal Rights Protection**: Under the National Civil Code 2074 of Nepal, marital property rights are legally protected. Ensure she retains copies of key family documents.\n2. **Mediation Framework**: Propose a supportive, face-to-face mediation session at the WRDC Janakpurdham center.\n3. **Safety Protocol**: Prioritize the physical security of the client. Coordinate with local police desks (Janakpur-7 desk) if active threats are present.\n\n*Note: This response was generated in offline mode as the Gemini API Key is pending setup.*`
        });
      }
    }, 1500);
    return;
  }

  try {
    const prompt = `Context: ${context || "General inquiries"}\nUser message: ${message}`;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    res.status(500).json({ error: error.message || "Internal AI generation failure" });
  }
});

// Setup development or production environment
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Developer Server setup using Vite middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted.");
  } else {
    // Production Server static asset setup
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files serving enabled.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WRDC Server running on http://localhost:${PORT}`);
  });
}

setupServer();
