import { dbService, Message } from "../db/firestore.js";
import { getCompletion } from "./llm.js";
import { getToolsForLLM, toolsRegistry } from "./tools.js";

const SYSTEM_PROMPT = `Eres OpenGravity, un asistente de IA personal seguro y eficiente ejecutándose localmente. 
Tu única interfaz de usuario es a través de Telegram. 
Priorizas respuestas concisas, útiles y siempre confirmas las acciones.`;

export const runAgentLoop = async (userId: number, text: string): Promise<string> => {
  const maxIterations = 5;
  let iterations = 0;

  // Guarda el mensaje del usuario en Firestore
  await dbService.addMessage(userId, "user", text);

  // Construye historial
  const history = await dbService.getHistory(userId);
  const messages: any[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
  ];

  const tools = getToolsForLLM();

  while (iterations < maxIterations) {
    iterations++;

    const message = await getCompletion(messages, tools);
    messages.push(message);

    if (message.tool_calls && message.tool_calls.length > 0) {
      for (const toolCall of message.tool_calls) {
        const toolName = (toolCall as any).function.name;
        const functionArgs = JSON.parse((toolCall as any).function.arguments || "{}");
        
        const tool = toolsRegistry[toolName];
        let toolResult = "";

        if (tool) {
          try {
            toolResult = await tool.execute(functionArgs);
          } catch (e: any) {
            toolResult = `Error executing tool: ${e.message}`;
          }
        } else {
          toolResult = `Tool ${toolName} not found`;
        }

        messages.push({
          tool_call_id: toolCall.id,
          role: "tool",
          name: toolName,
          content: String(toolResult),
        });
      }
    } else {
      // El agente ha terminado
      const finalContent = message.content || "";
      // Guarda la respuesta en DB
      await dbService.addMessage(userId, "assistant", finalContent);
      return finalContent;
    }
  }

  return "Perdón, he alcanzado el límite de iteraciones de pensamiento. ¿Podrías ser más específico?";
};
