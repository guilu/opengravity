export interface Tool {
  name: string;
  description: string;
  parameters: any;
  execute: (args: any) => Promise<string> | string;
}

const getCurrentTime: Tool = {
  name: "get_current_time",
  description: "Get the current time and date.",
  parameters: {
    type: "object",
    properties: {},
    required: []
  },
  execute: () => {
    return new Date().toLocaleString("es-ES", { timeZone: "Europe/Madrid" });
  }
};

export const toolsRegistry: Record<string, Tool> = {
  [getCurrentTime.name]: getCurrentTime
};

// Transform for OpenAI API format
export const getToolsForLLM = () => {
  return Object.values(toolsRegistry).map(tool => ({
    type: "function" as const,
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters
    }
  }));
};
