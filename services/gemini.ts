import { GoogleGenAI } from "@google/genai";
import { TileData, TileType } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

export const generateLevelLore = async (level: number): Promise<string> => {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a cosmic storyteller for a game called "Samoviy Karvon" (Celestial Caravan).
      The setting is a blend of Ancient Samarkand/Silk Road history and high-tech Space Opera.
      
      Generate a short, atmospheric log entry (max 50 words) for the current sector (Level ${level}) in Uzbek language.
      Mention star names that sound Persian or Arabic, trade goods (e.g., "Yulduzli Ipak", "Kvant Ziravorlar"), or architectural features in space.
      Do not describe the puzzle gameplay. Focus on the vibe.
      
      STRICT OUTPUT FORMAT:
      Do not use any titles, headers, or prefixes like "Log Entry", "Samoviy Karvon Log" or "Sektor ${level}".
      Just output the raw story text directly.`,
    });
    
    // Clean up just in case the model is chatty
    let text = response.text.trim();
    // Remove common prefixes if they appear despite instructions
    text = text.replace(/^(\*\*|")?Samoviy Karvon.*?:/i, '').trim();
    text = text.replace(/^(\*\*|")?Sektor \d+.*?:/i, '').trim();
    // Remove leading quotes if the model quoted the whole thing
    if (text.startsWith('"') && text.endsWith('"')) {
      text = text.slice(1, -1);
    }
    
    return text;
  } catch (error) {
    console.error("Lore generation failed", error);
    return "Ushbu sektorda yulduzlar jim. Ehtiyotkorlik bilan harakat qiling.";
  }
};

export const getHintFromAI = async (tiles: TileData[][]): Promise<string> => {
  try {
    const ai = getClient();
    
    // Simplify grid for AI consumption
    const gridDesc = tiles.map(row => 
      row.map(t => {
        let symbol = ' ';
        if (t.isSource) symbol = 'S';
        else if (t.isSink) symbol = 'E';
        else {
          switch(t.type) {
            case TileType.Straight: symbol = '|'; break;
            case TileType.Corner: symbol = 'L'; break;
            case TileType.Tee: symbol = 'T'; break;
            case TileType.Cross: symbol = '+'; break;
          }
        }
        return `[${symbol} r:${t.rotation}]`;
      }).join(' ')
    ).join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are the "Royal Astrolabe" (Shoh Usturlobi), a mystical AI helper in a puzzle game.
      The goal is to connect the Source (S) to the Sink (E) by rotating pipes.
      Current Grid State:
      ${gridDesc}
      
      Give a very brief, cryptic but helpful hint about a specific area of the board that might need attention. 
      Use metaphorical language relating to flow, harmony, or geometry. 
      Answer in Uzbek language.
      Max 1 sentence.`,
    });
    return response.text.trim();
  } catch (error) {
    return "Usturlob koinot changi tufayli xira tortdi.";
  }
};