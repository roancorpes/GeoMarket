import { GoogleGenAI, Type } from "@google/genai";
import { BusinessLocation, BusinessReportItem } from "../types";

// Initialize Gemini Client
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is available.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Searches for businesses using Gemini with Google Maps Grounding tool.
 */
export const searchBusinessesOnMap = async (
  segment: string,
  city: string,
  neighborhood: string
): Promise<{ locations: BusinessLocation[]; rawText: string }> => {
  const ai = getAiClient();

  try {
    // Prompt otimizado para quantidade e análise de densidade
    // Habilitamos o Thinking para que o modelo planeje múltiplas chamadas ao Maps se necessário
    const prompt = `
      Perform a deep and exhaustive search for '${segment}' businesses in the neighborhood of ${neighborhood}, city of ${city}.
      
      GOAL: Create a comprehensive database of ALL existing businesses (aim for 40-50+ locations if they exist).
      
      STRATEGY:
      1. First, analyze the request.
      2. EXECUTE the Google Maps tool.
      3. CRITICAL: The Maps tool often returns only 20 results. TO GET "ALL" ESTABLISHMENTS, YOU MUST CALL THE TOOL MULTIPLE TIMES if necessary (e.g., search for "${segment} in North ${neighborhood}", then "${segment} in South ${neighborhood}", or use specific keywords).
      4. START your text response by explicitly stating the ESTIMATED TOTAL count (e.g., "Found approximately 45 locations...").
      5. Ensure you capture the full name and address via the Google Maps tool grounding.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        // Enable thinking to allow the model to plan multiple tool calls/searches
        thinkingConfig: { thinkingBudget: 4096 },
        maxOutputTokens: 8192, 
      },
    });

    const locations: BusinessLocation[] = [];
    
    // Extract Grounding Chunks (The real map data)
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web?.uri && chunk.web?.title) {
             // Sometimes maps data comes as 'web' type in grounding depending on the query
             locations.push({
                title: chunk.web.title,
                uri: chunk.web.uri,
                sourceId: "web-grounding"
             });
        } else if (chunk.maps) {
             // Specific Maps structure
             locations.push({
                 title: chunk.maps.title,
                 uri: chunk.maps.uri,
                 sourceId: chunk.maps.sourceId
             });
        }
      });
    }

    // Remove duplicates based on URI or Title to ensure cleaner count
    const uniqueLocations = Array.from(new Map(locations.map(item => [item.uri || item.title, item])).values());

    return {
      locations: uniqueLocations,
      rawText: response.text || "Análise de quantidade não disponível.",
    };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw error;
  }
};

/**
 * Generates a structured report with Phone and Instagram using Gemini's knowledge base.
 * Note: Since we can't scrape Instagram, Gemini will use its training data or infer likely handles.
 */
export const generateDetailedReport = async (
  locations: BusinessLocation[]
): Promise<BusinessReportItem[]> => {
  const ai = getAiClient();

  // Limit batch size to prevent token overflow if list is huge
  // If list is > 50, we might need to batch, but for now we send all
  const namesList = locations.map(l => l.title).join(", ");
  
  const prompt = `
    I have a list of businesses: ${namesList}.
    
    Please create a JSON report for these businesses.
    For each business, provide:
    1. "name": The exact name.
    2. "phone": A likely phone number (formatted locally) if you know it, otherwise "Não disponível".
    3. "instagram": A likely Instagram handle (e.g., @businessname) if you know it, otherwise "Não disponível".
    4. "address": A short address summary.

    Return PURE JSON in the specified schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              phone: { type: Type.STRING },
              instagram: { type: Type.STRING },
              address: { type: Type.STRING },
            },
            required: ["name", "phone", "instagram", "address"],
          },
        },
      },
    });

    const jsonText = response.text || "[]";
    const reportData = JSON.parse(jsonText) as BusinessReportItem[];
    return reportData;

  } catch (error) {
    console.error("Gemini Report Generation Error:", error);
    throw error;
  }
};