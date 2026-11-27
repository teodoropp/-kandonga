import { ENV } from "../config/env.config";

export class AIService {
  static async generateInsight(prompt: string): Promise<string> {
    if (!prompt) {
      throw new Error("O campo 'prompt' é obrigatório.");
    }

    if (!ENV.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY não está configurada no servidor.");
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${ENV.GEMINI_API_KEY}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      })
    });

    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Falha na comunicação com a API Gemini.");
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return reply || "Nenhuma resposta foi gerada.";
  }
}
