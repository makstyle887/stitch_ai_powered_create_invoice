import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";

export const maxDuration = 30;

const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

// Schema specifically for the AI generation (using strings for dates to ensure valid JSON)
const aiInvoiceSchema = z.object({
    invoiceNumber: z.string().describe("Auto-generated or extracted invoice number"),
    issueDate: z.string().describe("ISO date string YYYY-MM-DD"),
    dueDate: z.string().describe("ISO date string YYYY-MM-DD"),
    billTo: z.object({
        name: z.string().describe("Client name"),
        address: z.string().optional().describe("Client address"),
        email: z.string().email().optional().describe("Client email"),
    }),
    items: z.array(
        z.object({
            description: z.string(),
            quantity: z.number(),
            unitPrice: z.number(),
        })
    ).describe("List of items/services"),
    paymentMethod: z.string().optional(),
    language: z.string().optional(),
    currency: z.string().optional(),
});

export async function POST(req: Request) {
    try {
        const { prompt } = await req.json();

        if (!prompt) {
            return new Response(JSON.stringify({ error: "Prompt is required" }), {
                status: 400,
            });
        }

        const result = await generateObject({
            model: google("gemini-2.5-flash"),
            schema: aiInvoiceSchema,
            prompt: `Extract invoice details from the following text. 
      If some fields are missing (like invoice number), generate reasonable defaults. 
      For dates, use today as issue date and 14 days later as due date if not specified.
      
      Text: "${prompt}"`,
        });

        return new Response(JSON.stringify(result.object), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    } catch (error) {
        console.error("AI Generation Error:", error);
        return new Response(JSON.stringify({ error: "Failed to generate invoice" }), {
            status: 500,
        });
    }
}
