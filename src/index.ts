import { ENV } from "./config.js";
import { startTelegramBot } from "./telegram/bot.js";

console.log("🌌 Iniciando OpenGravity...");
console.log(`🛡️ Whitelist de usuarios: ${ENV.TELEGRAM_ALLOWED_USER_IDS.join(", ")}`);

// Firebase initialization happens automatically via imports in the agent loop or specifically here if needed
import "./db/firestore.js"; 


// Start Long Polling bot
startTelegramBot();
