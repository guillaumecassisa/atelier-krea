import { z } from "zod";

export const onSiteSchema = z.object({
  serviceId: z.string().min(1),
  hours: z.number().positive().max(24),
  guests: z.number().int().positive().max(5000),
  itemId: z.string().min(1),
  distanceKm: z.number().min(0).max(2000),
});

export const lineSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive().max(10000),
  sizeId: z.string().optional(),
  materialId: z.string().optional(),
  finishId: z.string().optional(),
  personalization: z.record(z.string(), z.unknown()).optional(),
});

export const quoteRequestSchema = z.object({
  projectId: z.string().uuid().optional(),
  onSite: onSiteSchema.nullish(),
  lines: z.array(lineSchema).max(100),
  customDesign: z.boolean().optional(),
  deliveryOptionId: z.string().optional(),
  promoCode: z.string().max(40).optional(),
  save: z.boolean().optional(),
});

export const holdSchema = z.object({
  projectId: z.string().uuid(),
  quoteId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const checkoutSchema = z.object({
  quoteId: z.string().uuid(),
  kind: z.enum(["acompte", "solde", "total"]),
  bookingId: z.string().uuid().optional(),
});

/** Demande de devis volontairement courte : lieu, date, nombre de personnes, message, et un moyen de répondre. */
export const contactSchema = z.object({
  venue: z.string().trim().min(1).max(200),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  guests: z.coerce.number().int().positive().max(5000),
  message: z.string().max(5000).optional(),
  contact: z.string().trim().min(5).max(120), // e-mail ou téléphone
  products: z.string().max(1000).optional(), // sélection du devis en cours, jointe automatiquement
});
