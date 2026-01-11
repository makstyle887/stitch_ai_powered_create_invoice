
import { z } from "zod";

export const lineItemSchema = z.object({
    id: z.string().optional(),
    description: z.string().min(1, "Description is required"),
    quantity: z.number().min(0, "Quantity must be positive"),
    unitPrice: z.number().min(0, "Price must be positive"),
    total: z.number(),
});

export const invoiceSchema = z.object({
    invoiceNumber: z.string().min(1, "Invoice number is required"),
    issueDate: z.date(),
    dueDate: z.date(),

    // Bill From (Org) - usually prefilled but editable
    billFrom: z.object({
        name: z.string().min(1, "Name is required"),
        address: z.string().optional(),
        email: z.string().email().optional().or(z.literal('')),
    }),

    // Bill To (Client)
    clientId: z.string().optional(),
    billTo: z.object({
        name: z.string().min(1, "Client name is required"),
        address: z.string().optional(),
        email: z.string().email().optional().or(z.literal('')),
    }),

    items: z.array(lineItemSchema).min(1, "Add at least one item"),

    paymentMethod: z.string().optional(),
    taxRate: z.number().min(0),
    currency: z.string().default("USD"),
    language: z.string().default("en"),
    themeColor: z.string().default("#7c3aed"),
    templateId: z.string().optional(),
    logoUrl: z.string().url().optional().or(z.literal("")),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
export type LineItemValues = z.infer<typeof lineItemSchema>;
