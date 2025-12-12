import { GoogleGenAI } from "@google/genai";
import { ComponentItem } from "../types";

const API_KEY = process.env.API_KEY || '';

// System instruction to give context about the project
const getSystemInstruction = (inventory: ComponentItem[]) => `
You are an expert embedded systems engineer specializing in Arduino projects.
The user is building an automated watering system.
Current Hardware Inventory:
${inventory.map(i => `- ${i.name} (${i.description || ''})`).join('\n')}

Technical Context:
- Microcontroller: Arduino Nano.
- Power: 12V DC Source with LM2596 Step-down to 5V for Arduino.
- Actuator: 12V Pump controlled via 5V Relay Module.
- Sensors: Soil Moisture (likely Capacitive or Resistive), Potentiometer (10k).
- UI: 2 LEDs, 1 Button.

Your goal is to help the user with wiring, logic, troubleshooting, and component explanation.
Answer in Hebrew unless requested otherwise. Keep answers practical, concise, and safe (mention electrical safety regarding 12V/Mains if applicable).
`;

export const sendMessageToGemini = async (
  message: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  inventory: ComponentItem[]
): Promise<string> => {
  if (!API_KEY) {
    return "חסר מפתח API. אנא וודא שמשתנה הסביבה מוגדר.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    // Using gemini-2.5-flash for fast, reasoned responses about electronics
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: getSystemInstruction(inventory),
        temperature: 0.3, // Low temperature for technical accuracy
      },
      history: history
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "אירעה שגיאה בתקשורת עם ה-AI. אנא נסה שנית מאוחר יותר.";
  }
};