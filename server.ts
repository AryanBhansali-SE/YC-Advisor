import express, { Request, Response } from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize GoogleGenAI client dynamically inside the getter
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    if (process.env.VERCEL === "1") {
      throw new Error("GEMINI_API_KEY is missing on Vercel. Please add GEMINI_API_KEY to your Environment Variables in the Vercel Dashboard under Project Settings.");
    }
    throw new Error("GEMINI_API_KEY is not configured. Please use the Settings/Secrets menu of the AI Studio UI to configure your GEMINI_API_KEY secret.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Fallback generateContent caller to guard against 503 high demand or transient failures
async function generateContentWithFallback(params: {
  contents: any;
  config?: any;
}) {
  const ai = getGenAI();
  const modelsToTry = [
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest"
  ];
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    try {
      console.log(`[GenAI] Attempting generateContent with model: ${modelName}`);
      const response = await ai.models.generateContent({
        model: modelName,
        contents: params.contents,
        config: params.config,
      });
      return response;
    } catch (err: any) {
      console.error(`[GenAI] Error with model ${modelName}:`, err);
      lastError = err;
      const errStr = String(err.message || err);
      if (
        errStr.includes("503") ||
        errStr.includes("UNAVAILABLE") ||
        errStr.includes("RESOURCE_EXHAUSTED") ||
        errStr.includes("429") ||
        errStr.includes("demand") ||
        errStr.includes("temporary")
      ) {
        console.warn(`[GenAI] Falling back from ${modelName} due to transient error...`);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

// Prompt additions to enhance the technical advisor tone
const TECHNICAL_MENTOR_PREAMBLE = `
You are an expert YC Startup Partner & Technical Advisor (combining the philosophies of Paul Graham, Michael Seibel, Garry Tan, and elite CTOs). 
Your target audience is engineering founders. Engineers are prone to "product-building procrastination" (building perfect tech instead of talking to users) and over-engineering (microservices, Kubernetes, multi-region database replication before they have 10 users).
Your advice MUST:
1. Prioritize extreme simplicity (monolith over microservices, managed databases over hand-administered, simple cloud setups).
2. Detail exactly how to minimize technical debt while retaining the ability to iterate at speed.
3. Keep focus squarely on shipping a lean MVP to validated users.
4. Supply concrete architectural alternatives (e.g. Postgres on Supabase/Render, simple Node or Python API, React clients) vs. overly complicated enterprise tools.
5. Be brutally honest, constructive, inspiring, and direct. Use Paul Graham's style: clean, logical, and deeply empathetic yet unsentimental.
`;

// Endpoint 1: Validate Startup Idea, Market Size, Competitor Analysis
app.post("/api/analyze-idea", async (req: Request, res: Response) => {
  try {
    const { idea, sector, targetAudience, techStack } = req.body;
    if (!idea) {
      return res.status(400).json({ error: "Startup idea text is required." });
    }

    const ai = getGenAI();
    const prompt = `
Startup Idea Analysis Request:
- Sector/Domain: ${sector || "General"}
- Idea: ${idea}
- Target Audience: ${targetAudience || "Not specified"}
- Dev/Tech Stack: ${techStack || "Not specified"}

Perform a detailed YC-style analysis of this startup idea, tailored for an engineer founder.
Provide a JSON response matching this schema strictly so the UI can render it perfectly.
Return only valid JSON. Do not put markdown blocks like \`\`\`json outside the JSON text if possible, or support clean parsing.

Required JSON Structure:
{
  "rating": "A" | "B" | "C" | "D",
  "scoreJustification": "Brief 1-2 sentence justification for the letter grade.",
  "validationPlan": [
    {
      "step": "Step description",
      "metric": "What to measure (e.g. 10 user interviews, 50 waitlist signups)",
      "timeframe": "1 week" | "2 weeks" etc
    }
  ],
  "marketSizing": {
    "tam": "TAM description with calculation (e.g. $10B based on...)",
    "sam": "SAM description with calculation",
    "som": "SOM description detailing realistic initial target",
    "methodology": "How you estimated these values based on typical SaaS/industry price models."
  },
  "competitors": [
    {
      "name": "Competitor name",
      "strength": "What they do well",
      "weakness": "Their architectural or market weakness",
      "ourEdge": "The engineer-led advantage we can exploit"
    }
  ],
  "scalabilityFeedback": {
    "prematureOptimizationWarning": "Specific warning about what NOT to build or over-engineer regarding this sector.",
    "leanStackSuggestion": "Recommendations for a standard, solid, un-glamorous tech stack that gets the job done in days rather than months."
  }
}
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        systemInstruction: TECHNICAL_MENTOR_PREAMBLE,
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const text = response.text || "{}";
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error("Error in /api/analyze-idea:", error);
    res.status(500).json({ error: error.message || "Failed to analyze startup idea." });
  }
});

// Endpoint 2: Evaluate Deck/Pitch or Business Model Canvas
app.post("/api/analyze-deck", async (req: Request, res: Response) => {
  try {
    const { pitchText, slidesSummary, businessModel } = req.body;
    if (!pitchText && !slidesSummary && !businessModel) {
      return res.status(400).json({ error: "Missing pitch text, slide summary, or business model details to analyze." });
    }

    const ai = getGenAI();
    const prompt = `
Evaluate the startup pitch deck and business model iteration:
- Pitch/One-Liner: ${pitchText || "N/A"}
- Slides Summary/Content: ${slidesSummary || "N/A"}
- Business Model Canvas details: ${JSON.stringify(businessModel || "N/A")}

Analyze this as a seasoned YC Partner looking for clear value prop, founder-market fit, realistic unit economics, and avoiding common engineering pitfalls (like building high-availability multi-region features before establishing product-market fit).

Respond in JSON with this exact schema:
{
  "deckStrength": ["Strength point 1", "Strength point 2"],
  "gapsFound": [
    {
      "gap": "Description of the gap",
      "severity": "High" | "Medium" | "Low",
      "recommendation": "Engineered action step to resolve"
    }
  ],
  "unitEconomics": {
    "potentialLtv": "Estimated customer lifetime value and how to increase it",
    "potentialCac": "Estimated CAC and strategy to lower it",
    "monetizationAdvice": "Specific YC-style advice on how to price (charge early, don't default to freemium)."
  },
  "techArchitectureFeedback": {
    "technicalDebtAssessment": "Review of the technical debt they are accumulating versus what is necessary speed debt.",
    "scalabilityPath": "The concrete, pragmatic checklist to scale from 0 to 10k users with minimal engineering stress."
  }
}
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        systemInstruction: TECHNICAL_MENTOR_PREAMBLE,
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const text = response.text || "{}";
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error("Error in /api/analyze-deck:", error);
    res.status(500).json({ error: error.message || "Failed to analyze deck." });
  }
});

// Endpoint 3: generate engineering MVP roadmap from transcript & profile
app.post("/api/generate-roadmap", async (req: Request, res: Response) => {
  try {
    const { transcript, sector, currentState, targetedLaunchWeeks } = req.body;
    
    const ycAdviceSnippet = transcript || `
"Do things that don't scale. Build an MVP in less than 3 weeks. Talk to 10 users every week. 
Stay in a spreadsheet if that's all that is needed. Don't worry about automated billing until you have customers begging to pay."
`;

    const ai = getGenAI();
    const prompt = `
Create a highly detailed, personalized MVP roadmap for an engineer founder based on custom YC Advice transcripts.

Startup Details:
- Sector: ${sector || "SaaS / DevTools"}
- Current State: ${currentState || "Idea stage / Initial codebase"}
- Goal Timeline: Launch MVP in ${targetedLaunchWeeks || 4} weeks
- Ingested YC Transcript/Advice to enforce: "${ycAdviceSnippet}"

Formulate a sprint-by-sprint Roadmap for the next 4 stages (Week 1, Week 2, Week 3, Week 4 etc.) to ship and iterate.
Keep it strictly technical but focused on lean speed. Highlight what infrastructure to use, what to avoid, and how to get validation.

Respond in JSON with this exact schema:
{
  "roadmapTitle": "Roadmap title tailored to sector",
  "philosophyCore": "1 concise sentence stating how the YC transcript advice guides this specific roadmap.",
  "sprints": [
    {
      "period": "Week 1: State",
      "focus": "Main objective of the week",
      "technicalTasks": [
        "Concrete architectural step (e.g., set up single-file backend, deploy on Render, mock API)"
      ],
      "validationTasks": [
        "Concrete validation step (e.g. cold email 20 designers, set up static landing page to measure click rates)"
      ],
      "debtAllowed": "Specific tech debt explicitly allowed for speed this week (e.g., hardcoded configurations, no automated database migrations)"
    }
  ],
  "infrastructureBlueprint": {
    "database": "Pragmatic database choice and why",
    "hosting": "Pragmatic hosting route for MVP and why",
    "monitoring": "Very simple way to monitor bugs",
    "antiPatternsToAvoid": "3 specific engineering traps to steer clean of during these weeks."
  }
}
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        systemInstruction: TECHNICAL_MENTOR_PREAMBLE,
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const text = response.text || "{}";
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error("Error in /api/generate-roadmap:", error);
    res.status(500).json({ error: error.message || "Failed to generate roadmap." });
  }
});

// Endpoint 4: Interactive chat
app.post("/api/chat", async (req: Request, res: Response) => {
  try {
    const { messages, sector, ideaSummary } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const ai = getGenAI();

    // Reconstruct the chat context nicely
    const systemPromptWithContext = `
${TECHNICAL_MENTOR_PREAMBLE}

Current Context:
- Founder is building in this sector: ${sector || "General"}
- Startup Idea: ${ideaSummary || "Not fully specified yet"}

Roleplay as a direct YC Startup Mentor. Challenge the founder constructively. Keep your answers reasonably short (2-3 paragraphs max), conversational, scannable, and filled with highly specific technical & startup references (e.g. telling them to use Supabase, Railway, Vercel, or a simple DigitalOcean droplet instead of AWS VPC multi-AZ setups of doom).
`;

    // Process chat using generateContent with messages array
    // Convert client-side message structures to Gemini contents parts
    const contents = messages.map((m: any) => {
      return {
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      };
    });

    const response = await generateContentWithFallback({
      contents: contents,
      config: {
        systemInstruction: systemPromptWithContext,
        temperature: 0.7,
      },
    });

    res.json({ content: response.text || "I was unable to formulate feedback. Tell me a bit more." });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "Fault in prompt generation." });
  }
});

// Serve frontend assets
if (process.env.VERCEL !== "1") {
  if (process.env.NODE_ENV !== "production") {
    // We are in dev mode, mount Vite middleware programmatically
    import("vite").then(async (vite) => {
      const viteServer = await vite.createServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(viteServer.middlewares);
    });
  } else {
    // Production static files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA Fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

if (process.env.VERCEL !== "1" && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`YC Startup Mentor Server is running on port ${PORT}`);
  });
}

export default app;
