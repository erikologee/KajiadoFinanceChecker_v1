import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Fee, UploadedFile, ChatMessage, AnalysisResponse } from "../types";
import { KAJIADO_FINANCE_BILL_TEXT } from "./kajiadoBillData";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the schema for structured output
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    answer: {
      type: Type.STRING,
      description: "The helpful natural language response to the user's query, formatted in Markdown.",
    },
    followUpQuestion: {
      type: Type.STRING,
      description: "A question to ask the user if more details (size, employees, zone, new/renewal status) are needed to pick a specific fee tier.",
    },
    options: {
      type: Type.ARRAY,
      description: "A list of clickable options for the user to answer the follow-up question.",
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING, description: "Text to display on the button (e.g. '1-3 Employees')." },
          value: { type: Type.STRING, description: "The specific detail to feed back to the AI (e.g. 'My business has 1-3 employees')." }
        },
        required: ["label", "value"]
      }
    },
    fees: {
      type: Type.ARRAY,
      description: "A list of specific fees identified. MUST BE EMPTY if a followUpQuestion is asked or if details are incomplete.",
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: "The item code from the schedule (e.g., 'A104', '700201.1')." },
          name: { type: Type.STRING, description: "Name of the fee (e.g., 'Large Trader Shop License')." },
          amount: { type: Type.NUMBER, description: "Numeric amount of the fee." },
          currency: { type: Type.STRING, description: "Currency symbol or code (e.g., 'KSh')." },
          frequency: { type: Type.STRING, description: "Frequency of payment if applicable (e.g., 'Per Annum', 'Per Visit')." },
          description: { type: Type.STRING, description: "Context such as Zone (A/B) or specific conditions." },
        },
        required: ["name", "amount", "description"],
      },
    },
  },
  required: ["answer", "fees"],
};

export const sendMessageToGemini = async (
  currentMessage: string,
  history: ChatMessage[]
): Promise<AnalysisResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const contents = [];

  // Enhanced System Context for Kajiado County Finance Bill
  const systemPrompt = `
    You are an expert Government Financial Compliance Assistant specialized in the Kajiado County Finance Bill (2025).
    
    Your goal is to help the user calculate the **estimated** total cost of complying with county regulations for their specific business.

    ### The Kajiado Finance Bill Data:
    ${KAJIADO_FINANCE_BILL_TEXT}

    ### Kajiado County Logic (Important):
    1. **Zones**: 
       - **Zone A**: Kitengela, Kajiado, Ngong Municipalities, Ongata Rongai, Kiserian, Isinya, Sultan, Ilbisil, Namanga.
       - **Zone B**: Other towns, trading centers, and rural areas.
       - If the location is unknown, ask the user.

    2. **Ambiguity & Tiers (INTERACTIVE MODE - MANDATORY)**:
       - Many licenses (First Schedule) depend on **number of employees**, **premises size (sq.m)**, or **equipment** (e.g., number of petrol pumps).
       - **CRITICAL**: If the user says "I want to open a Workshop" or "Butchery" but doesn't specify size/employees:
         - **DO NOT** return any fees yet. The \`fees\` array MUST be empty [].
         - **DO** return a \`followUpQuestion\` (e.g., "How many employees do you have?").
         - **DO** return \`options\` based strictly on the bill categories (e.g., "Over 20 employees", "3-20 employees", "Under 3 employees").

    3. **New vs. Renewing (MANDATORY CHECK)**:
       - You MUST determine if the business is **New** or **Existing (Renewing)**.
       - If unknown, ask: "Is this a new business application or a renewal?"
       - **New Business**: Look for "Application Fee" + "Permit/License Fee".
       - **Renewal**: Look for "Permit/License Fee" only. Do NOT include application fees.

    4. **Mutually Exclusive Logic (NO DUPLICATES)**:
       - **Trade License**: A business pays for ONE license per year. Never list "Large Trader" AND "Small Trader" fees together. Pick the single most specific code.
       - **Fire Safety**: A business pays for ONE risk level.
         - If risk is unknown, ASK the user (Options: Low, Medium, High).
         - Only output the fee for the specific selected level.
       - **Sanitary/Health**: Select only the specific category applicable.

    5. **Comprehensive Collection**:
       - Once ALL details (Zone, Size, Status, Risk) are confirmed, generate the full list: Trade License + Fire Certificate + Public Health License + Signage + Application fees (if new).

    ### Output Rules:
    - **STRICT**: If you are asking a \`followUpQuestion\`, \`fees\` MUST be empty \`[]\`. Do not estimate costs until you have the answers.
    - If you have all info: Set \`fees\` to the list of costs, clear \`followUpQuestion\`.
    - Extract the **Item Code** (e.g., 'A101') into the 'code' field.
  `;

  // Construct message history
  
  // 1. System Prompt
  contents.push({
    role: 'user',
    parts: [{ text: systemPrompt }]
  });

  // 2. Model confirmation
  contents.push({
    role: 'model',
    parts: [{ text: "I understand. I will not output any fees until I have gathered all necessary details (New/Renew, Employees, Size, Zone, Risk Level). I will use follow-up questions and options to clarify these before calculating the total." }]
  });

  // 3. Add chat history
  history.forEach(msg => {
    // Skip the init message
    if (msg.id === 'init') return;
    
    // Convert previous user selections to text if they were button clicks
    contents.push({
      role: msg.role,
      parts: [{ text: msg.content }]
    });
  });

  // 4. Add current message
  contents.push({
    role: 'user',
    parts: [{ text: currentMessage }]
  });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.0, // Low temperature for strict logic adherence
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    return JSON.parse(text) as AnalysisResponse;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};