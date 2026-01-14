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
  neighborhood?: string
): Promise<{ locations: BusinessLocation[]; rawText: string }> => {
  const ai = getAiClient();

  try {
    const locationContext = neighborhood 
      ? `in the neighborhood of ${neighborhood}, city of ${city}` 
      : `across the entire city of ${city}`;

    const prompt = `
      Perform a deep and exhaustive search for '${segment}' businesses ${locationContext}.
      
      GOAL: Create a comprehensive database of ALL existing businesses.
      
      IMPORTANT: For each business found, I need to know its geographical position if possible.
      
      STRATEGY:
      1. Use the Google Maps tool.
      2. Call the tool multiple times to cover different areas of ${city}.
      3. For each location, identify the title, full address, and the Maps URI.
      4. If the grounding metadata allows, try to verify their coordinates.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        thinkingConfig: { thinkingBudget: 4096 },
        maxOutputTokens: 8192, 
      },
    });

    const locations: BusinessLocation[] = [];
    
    // Extract Grounding Chunks
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        let title = '';
        let uri = '';
        let sourceId = '';

        if (chunk.web?.uri && chunk.web?.title) {
          title = chunk.web.title;
          uri = chunk.web.uri;
          sourceId = "web-grounding";
        } else if (chunk.maps) {
          title = chunk.maps.title;
          uri = chunk.maps.uri;
          sourceId = chunk.maps.sourceId;
        }

        if (title && uri) {
          // Attempt to extract lat/lng from URI if it looks like: ...!3d-23.55!4d-46.63...
          let lat: number | undefined;
          let lng: number | undefined;
          
          try {
            const latMatch = uri.match(/!3d(-?\d+\.\d+)/);
            const lngMatch = uri.match(/!4d(-?\d+\.\d+)/);
            if (latMatch) lat = parseFloat(latMatch[1]);
            if (lngMatch) lng = parseFloat(lngMatch[1]);
          } catch (e) {}

          locations.push({ title, uri, sourceId, latitude: lat, longitude: lng });
        }
      });
    }

    // If we have locations but NO coordinates, let's do a quick second pass to estimate them
    // This makes the map actually work even if the URI parsing fails
    const locationsWithoutCoords = locations.filter(l => !l.latitude);
    if (locationsWithoutCoords.length > 0) {
      const namesToGeocode = locationsWithoutCoords.slice(0, 15).map(l => l.title).join(", ");
      const geocodePrompt = `For these businesses in ${city}: ${namesToGeocode}, provide their approximate latitude and longitude in JSON format. Use the format [{"title": "...", "lat": 0.0, "lng": 0.0}]. Return ONLY the JSON.`;
      
      try {
        const geoResponse = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: geocodePrompt,
          config: { responseMimeType: "application/json" }
        });
        const geoData = JSON.parse(geoResponse.text || "[]");
        geoData.forEach((geo: any) => {
          const loc = locations.find(l => l.title === geo.title);
          if (loc) {
            loc.latitude = geo.lat;
            loc.longitude = geo.lng;
          }
        });
      } catch (e) {
        console.warn("Geocoding pass failed", e);
      }
    }

    const uniqueLocations = Array.from(new Map(locations.map(item => [item.uri || item.title, item])).values());

    return {
      locations: uniqueLocations,
      rawText: response.text || "Análise concluída.",
    };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw error;
  }
};

/**
 * Generates a structured report with Phone and Instagram using Gemini's knowledge base.
 */
export const generateDetailedReport = async (
  locations: BusinessLocation[]
): Promise<BusinessReportItem[]> => {
  const ai = getAiClient();
  const namesList = locations.map(l => l.title).join(", ");
  
  const prompt = `
    I have a list of businesses: ${namesList}.
    Create a JSON report for these businesses.
    Return: "name", "phone", "instagram" (handle with @), "address".
    Return PURE JSON.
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
    return JSON.parse(jsonText) as BusinessReportItem[];
  } catch (error) {
    console.error("Gemini Report Generation Error:", error);
    throw error;
  }
};