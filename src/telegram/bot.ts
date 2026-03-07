import { Bot } from "grammy";
import { ENV } from "../config.js";
import { runAgentLoop } from "../agent/loop.js";
import { transcribeAudio, listModels } from "../agent/llm.js";
import { downloadFile, cleanupFile } from "../utils/file_utils.js";

// Initialize the bot with the token from environment variables
const bot = new Bot(ENV.TELEGRAM_BOT_TOKEN);

// Security Middleware: Whitelist of User IDs
bot.use(async (ctx, next) => {
  if (!ctx.from) return; // Skip if no user info

  const userId = ctx.from.id;
  if (!ENV.TELEGRAM_ALLOWED_USER_IDS.includes(userId)) {
    console.warn(`⚠️ Intento de acceso no autorizado - ID: ${userId}`);
    // Optionally alert the admin here
    return; // Stop processing entirely
  }

  await next();
});

// Shared logic for processing text through the agent
async function processAgentRequest(ctx: any, text: string) {
  const userId = ctx.from.id;
  await ctx.replyWithChatAction("typing");

  try {
    const response = await runAgentLoop(userId, text);
    const messageChunks = response.match(/.{1,4000}/g) || ["(Empty response)"];
    for (const chunk of messageChunks) {
      await ctx.reply(chunk);
    }
  } catch (error: any) {
    console.error(`❌ Error procesando mensaje para ${userId}:`, error);
    await ctx.reply("Ha ocurrido un error inesperado al procesar tu solicitud.");
  }
}

// Handle commands (e.g. /start)
bot.command("start", async (ctx) => {
  await ctx.reply("¡Hola! Soy OpenGravity, tu agente personal. ¿En qué te puedo ayudar hoy?");
});

bot.command("clear", async (ctx) => {
  const { dbService } = await import("../db/firestore.js");
  if (ctx.from) {
    await dbService.clearHistory(ctx.from.id);
    await ctx.reply("He olvidado nuestra conversación anterior. ¡Empecemos de cero!");
  }
});

bot.command("models", async (ctx) => {
  await ctx.replyWithChatAction("typing");
  const models = await listModels();
  
  if (models.length === 0) {
    await ctx.reply("No he podido recuperar la lista de modelos de Groq.");
    return;
  }

  const modelList = models.map(m => `• \`${m}\``).join("\n");
  await ctx.reply(`📚 *Modelos disponibles en Groq:*\n\n${modelList}`, { parse_mode: "Markdown" });
});

// Handle incoming text messages
bot.on("message:text", async (ctx) => {
  await processAgentRequest(ctx, ctx.message.text);
});

// Handle voice and audio messages
bot.on(["message:voice", "message:audio"], async (ctx) => {
  const userId = ctx.from.id;
  const audio = ctx.message.voice || ctx.message.audio;
  
  if (!audio) return;

  await ctx.replyWithChatAction("typing");

  let filePath = "";
  try {
    // Get file info from Telegram
    const file = await ctx.getFile();
    const fileUrl = `https://api.telegram.org/file/bot${ENV.TELEGRAM_BOT_TOKEN}/${file.file_path}`;
    
    // Download to local temp folder
    let extension = file.file_path?.split(".").pop() || "ogg";
    if (extension === "oga") extension = "ogg";
    
    filePath = await downloadFile(fileUrl, extension);

    // Transcribe via Groq Whisper
    const transcription = await transcribeAudio(filePath);
    
    if (!transcription || transcription.trim().length === 0) {
      await ctx.reply("No he podido entender el audio, ¿puedes repetirlo?");
      return;
    }

    await ctx.reply(`📝 _Transcripción:_ "${transcription}"`, { parse_mode: "Markdown" });

    // Process the transcribed text as a normal request
    await processAgentRequest(ctx, transcription);
  } catch (error) {
    console.error(`❌ Error gestionando audio para ${userId}:`, error);
    await ctx.reply("Hubo un error al procesar el audio.");
  } finally {
    if (filePath) cleanupFile(filePath);
  }
});

// Capture and log errors (prevents the bot from crashing on long polling errors)
bot.catch((err) => {
  console.error("Bot error:", err);
});

export const startTelegramBot = async () => {
  console.log("🤖 Iniciando bot de Telegram en modo Long Polling...");
  bot.start({
    onStart: (info) => {
      console.log(`✅ Conectado exitosamente como @${info.username}`);
    },
  });
};
