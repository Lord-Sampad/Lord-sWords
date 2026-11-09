import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: "15mb" }));

// Initialize Google GenAI with recommended telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Endpoint: AI Copilot Generation & Document Transformation
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { action, prompt, selectedText, fullDocumentText, tone } = req.body;

    const clientKey = (req.headers["x-gemini-api-key"] as string) || req.body?.apiKey || process.env.GEMINI_API_KEY;
    if (!clientKey) {
      return res.status(503).json({
        error: "GEMINI_API_KEY is not configured on the server or provided in request.",
      });
    }

    const activeAi = clientKey === process.env.GEMINI_API_KEY ? ai : new GoogleGenAI({
      apiKey: clientKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    let systemInstruction =
      "You are an expert native Microsoft Word Copilot and editorial assistant. Provide direct, professionally formatted output matching the requested style. Return clean HTML snippets (using <p>, <h1>, <h2>, <ul>, <ol>, <li>, <strong>, <em>, <table>, <tr>, <th>, <td>, <blockquote>) that can be seamlessly inserted into a rich Word document. Do not wrap in markdown code blocks like ```html unless explicitly asked.";

    let promptContent = "";

    switch (action) {
      case "draft":
        promptContent = `Draft a well-written document section on the topic: "${prompt}". Tone: ${tone || "Professional"}. Provide formatted HTML suitable for Word.`;
        break;

      case "rewrite":
        promptContent = `Rewrite the following text to improve clarity, flow, and elegance. Tone: ${tone || "Executive"}.\n\nText:\n"${selectedText || prompt}"`;
        break;

      case "summarize":
        promptContent = `Provide a crisp executive summary of the following document content in 2-3 structured paragraphs with bullet points.\n\nContent:\n"${selectedText || fullDocumentText}"`;
        break;

      case "proofread":
        promptContent = `Proofread the following text, correcting any grammatical, punctuation, or stylistic errors while preserving the original meaning. Return the corrected text as clean HTML paragraphs.\n\nText:\n"${selectedText || prompt}"`;
        break;

      case "table":
        promptContent = `Generate an HTML <table> (with styled <th> headers and multiple structured data rows <tr><td>) for: "${prompt || selectedText}". Ensure valid table tags.`;
        break;

      case "formalize":
        promptContent = `Convert this text into formal corporate or academic language appropriate for an official Microsoft Word report:\n\n"${selectedText || prompt}"`;
        break;

      default:
        promptContent = prompt || "Provide helpful writing suggestions.";
        break;
    }

    const response = await activeAi.models.generateContent({
      model: "gemini-3.8-flash",
      contents: promptContent,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const generatedText = response.text || "";

    return res.json({
      success: true,
      text: generatedText,
      action,
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({
      error: error?.message || "Failed to generate AI response",
    });
  }
});

// Endpoint: AI Document Analysis & Statistics
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { documentText } = req.body;
    if (!documentText || documentText.trim().length === 0) {
      return res.status(400).json({ error: "Document text is empty" });
    }

    const clientKey = (req.headers["x-gemini-api-key"] as string) || req.body?.apiKey || process.env.GEMINI_API_KEY;
    if (!clientKey) {
      return res.status(503).json({ error: "GEMINI_API_KEY is not configured on the server or provided in request." });
    }
    const activeAi = clientKey === process.env.GEMINI_API_KEY ? ai : new GoogleGenAI({
      apiKey: clientKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    const response = await activeAi.models.generateContent({
      model: "gemini-3.8-flash",
      contents: `Analyze this document and provide:
1. Overall tone assessment (1 sentence)
2. Readability level (e.g. Grade 10, Professional, Academic)
3. 3 key recommendations to improve clarity or impact.
Return as clean HTML lists.

Document text:
${documentText.slice(0, 5000)}`,
    });

    return res.json({
      success: true,
      analysis: response.text || "No analysis available",
    });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Analysis failed" });
  }
});

// Serve Hunspell dictionary files and public static assets
app.use("/dicts", express.static(path.resolve(__dirname, "public", "dicts"), {
  setHeaders: (res) => {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=86400");
  },
}));
app.use(express.static(path.resolve(__dirname, "public")));

// Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`DocuWord Pro server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
