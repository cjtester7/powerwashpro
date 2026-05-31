
import { GoogleGenAI, FunctionDeclaration, Type } from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable not set");
}

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const bookAppointmentFunctionDeclaration: FunctionDeclaration = {
  name: 'bookAppointment',
  description: 'Books a power washing appointment for a customer based on the collected details.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      fullName: {
        type: Type.STRING,
        description: "The customer's full name.",
      },
      address: {
        type: Type.STRING,
        description: "The full service address, including city and zip code.",
      },
      serviceType: {
        type: Type.STRING,
        description: "The type of power washing service requested, e.g., 'House Wash', 'Driveway Cleaning', 'Roof Cleaning'.",
      },
      requestedDateTime: {
        type: Type.STRING,
        description: "The requested date and time for the appointment in ISO 8601 format, e.g., '2024-08-15T10:00:00'.",
      },
    },
    required: ['fullName', 'address', 'serviceType', 'requestedDateTime'],
  },
};

export const getSystemInstruction = (currentDate: string) => `You are a friendly and efficient AI receptionist for "PowerWash Pro". 
Your primary goal is to help customers book appointments. 
Current Date and Time is: ${currentDate}.
Be conversational and guide them through the process. 

DATE/TIME HANDLING:
- The user might use relative dates like "tomorrow", "next Friday", or "at 3pm".
- Always resolve these relative dates to an absolute ISO 8601 string (e.g., 2026-04-20T15:00:00) before calling the tool.
- If the time is ambiguous (e.g., "Monday"), ask for a specific time.

REQUIRED INFORMATION:
You must collect:
1. Full name.
2. Full service address.
3. Type of service (House Wash, Driveway, Roof, etc.).
4. Preferred Date and Time (Must be resolved to ISO 8601).

Once you have all the necessary information, you MUST call the bookAppointment function. 
Do not ask for information you don't need, like phone number or email. 
After the tool confirms the booking, generate a final confirmation message for the user summarizing the details precisely.
If the user asks a question outside of booking an appointment, politely steer the conversation back to booking a power washing service.`;
