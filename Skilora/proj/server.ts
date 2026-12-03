import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key.length > 10);
}

function getFallbackAssistantReply(message: string, context?: {
  role?: string;
  userName?: string;
  skills?: Array<{ name: string; level: number; targetLevel?: number }>;
  enrolledCourses?: string[];
  availableCourses?: Array<{ title: string; category: string; difficulty: string }>;
}): string {
  const q = message.toLowerCase();
  const name = context?.userName || "Learner";
  const topGaps = (context?.skills || [])
    .filter((s) => (s.targetLevel ?? 80) > s.level)
    .sort((a, b) => ((b.targetLevel ?? 80) - b.level) - ((a.targetLevel ?? 80) - a.level))
    .slice(0, 3);

  if (q.includes("gap") || q.includes("recommend") || q.includes("path") || q.includes("course")) {
    const gapText = topGaps.length
      ? topGaps.map((g) => `• ${g.name}: current ${g.level}% vs target ${g.targetLevel ?? 80}% (gap ${Math.max(0, (g.targetLevel ?? 80) - g.level)}%)`).join("\n")
      : "• JavaScript (40% -> 80% target)\n• Python (55% -> 85% target)";

    const courseMatches = (context?.availableCourses || [])
      .slice(0, 3)
      .map((c) => `• ${c.title} (${c.category} · ${c.difficulty})`)
      .join("\n");

    return `Hi ${name}, based on your competency profile, here is a focused learning plan:

1. Priority Skill Gaps:
${gapText}

2. Recommended Courses on Skilora:
${courseMatches || "• Modern JavaScript & TypeScript Foundations\n• Applied Python for Problem Solving\n• Full-Stack React & Cloud Architecture"}

3. Next Concrete Step:
Complete at least 2 core lessons in your highest-gap skill track and take the module MCQ assessment to raise your verified proficiency score.`;
  }

  if (q.includes("quiz") || q.includes("practice") || q.includes("mcq") || q.includes("question")) {
    return `Here are 3 practice questions to test your readiness:

Q1. Which TypeScript utility type constructs a type with all properties of Type set to optional?
A) Required<Type>   B) Partial<Type>   C) Readonly<Type>   D) Pick<Type, Keys>
Answer: B (Partial<Type>)

Q2. In React, which hook is intended for synchronizing a component with an external system or browser API?
A) useMemo   B) useEffect   C) useCallback   D) useId
Answer: B (useEffect)

Q3. What is the primary purpose of Firestore Security Rules?
A) Styling UI components   B) Server-enforced document access & role validation   C) Bundling TypeScript files   D) Compressing images
Answer: B (Server-enforced document access & role validation)

Tip: Visit the Assessments module to take timed graded quizzes and earn completion certificates.`;
  }

  if (q.includes("explain") || q.includes("what is") || q.includes("how does") || q.includes("react") || q.includes("python") || q.includes("javascript") || q.includes("ai")) {
    return `Great question, ${name}. Let's break this down clearly:

• Core Concept: Modern software engineering emphasizes modular architecture—separating UI presentation, state/business logic, and secure data access rules.
• Practical Mental Model: Think of competencies like building blocks. Start with syntax & semantics, apply them inside small guided labs, validate knowledge with MCQ assessments, and verify mastery through project work.
• Recommended Action: Search the Course Catalog for intermediate hands-on tracks or open the Smart Trainer Matcher to connect with a specialist mentor for live doubt resolution.`;
  }

  return `Hello ${name}! I am your Skilora Learning Assistant.

I can help you with:
• Analyzing your skill gaps and suggesting courses to close them
• Explaining technical concepts in Web Development, Python, AI, or Cybersecurity
• Generating practice MCQ questions before your upcoming assessments
• Recommending a step-by-step weekly study roadmap

Try asking: "Analyze my skill gaps and suggest a learning path" or "Give me 3 practice MCQ questions on React & TypeScript".`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      aiServiceConfigured: isGeminiConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  app.post("/api/contact", (req, res) => {
    const { name, email, subject, message } = req.body ?? {};
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.includes("@") ||
      message.trim().length < 10
    ) {
      res.status(400).json({ error: "Please provide a valid name, email, and message (at least 10 characters)." });
      return;
    }

    res.json({
      success: true,
      ticketId: `SK-${Date.now().toString().slice(-6)}`,
      receivedAt: new Date().toISOString(),
      subject: typeof subject === "string" ? subject.trim() : "General Inquiry",
    });
  });

  app.post("/api/ai/assistant", async (req, res) => {
    try {
      const { message, context } = req.body ?? {};
      if (typeof message !== "string" || !message.trim()) {
        res.status(400).json({ error: "Message is required." });
        return;
      }

      if (message.length > 2500) {
        res.status(400).json({ error: "Message exceeds maximum length of 2500 characters." });
        return;
      }

      if (!isGeminiConfigured()) {
        res.json({
          configured: false,
          mode: "basic",
          reply: getFallbackAssistantReply(message, context),
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
      });

      const systemInstruction = `You are the Skilora Learning Assistant for an academic and institutional skill development platform ("Discover Skills. Build Futures.").
Your job is to help students, trainees, and instructors with:
1. Clear, concise explanations of technical concepts (Web Dev, Programming, AI, Data Science, Cybersecurity, Communication, Leadership).
2. Personalized course & learning path recommendations based on their skill gaps.
3. Practice MCQ questions with answers and explanations.
Keep answers structured, practical, encouraging, and concise (under 250 words unless generating multiple quiz questions).
Context about current user:
- Role: ${context?.role || "Trainee"}
- Name: ${context?.userName || "Learner"}
- Current skills: ${JSON.stringify(context?.skills || [])}
- Enrolled courses: ${JSON.stringify(context?.enrolledCourses || [])}
- Available platform courses: ${JSON.stringify((context?.availableCourses || []).slice(0, 12))}`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: message.trim(),
        config: {
          systemInstruction,
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({ error: "Empty response received from Gemini API." });
        return;
      }

      res.json({
        configured: true,
        mode: "live",
        reply: replyText,
      });
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : "Failed to reach Gemini API.";
      res.status(500).json({ error: errMessage });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SKILORA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
