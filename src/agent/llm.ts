import OpenAI from "openai";
import { ENV } from "../config.js";
import fs from "fs";

// Primary Provider: Groq
const groqClient = new OpenAI({
  apiKey: ENV.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// Fallback: OpenRouter
const openRouterClient = ENV.OPENROUTER_API_KEY ? new OpenAI({
  apiKey: ENV.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
}) : null;

const DEFAULT_MODEL_GROQ = "llama-3.3-70b-versatile";
const WHISPER_MODEL_GROQ = "whisper-large-v3";

export const getCompletion = async (
  messages: any[],
  tools: any[] = []
) => {
  try {
    const response = await groqClient.chat.completions.create({
      model: DEFAULT_MODEL_GROQ,
      messages,
      tools: tools.length > 0 ? tools : undefined,
      tool_choice: tools.length > 0 ? "auto" : undefined,
      temperature: 0.2,
    });

    return response.choices[0].message;
  } catch (error) {
    console.error("❌ Error en Groq API:", error);

    if (openRouterClient) {
      console.log("🔄 Reintentando con OpenRouter (fallback)...");
      const fallbackResponse = await openRouterClient.chat.completions.create({
        model: ENV.OPENROUTER_MODEL,
        messages,
        tools: tools.length > 0 ? tools : undefined,
        tool_choice: tools.length > 0 ? "auto" : undefined,
        temperature: 0.2,
      });

      return fallbackResponse.choices[0].message;
    }

    throw new Error("All LLM providers failed.");
  }
};

export const transcribeAudio = async (filePath: string): Promise<string> => {
  try {
    const transcription = await groqClient.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: WHISPER_MODEL_GROQ,
      response_format: "text",
    });

    return transcription as unknown as string;
  } catch (error) {
    console.error("❌ Error de transcripción:", error);
    throw new Error("Failed to transcribe audio.");
  }
};

export const listModels = async (): Promise<string[]> => {
  try {
    const models = await groqClient.models.list();
    // Filter for models that are likely chat/text-based (usually have names like llama, mixtral, etc.)
    // and exclude whisper/audio models for this list.
    return models.data
      .filter(m => !m.id.includes("whisper"))
      .map(m => m.id);
  } catch (error) {
    console.error("❌ Error listando modelos de Groq:", error);
    return [];
  }
};
