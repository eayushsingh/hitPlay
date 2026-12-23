import { z } from "zod";
import { parseYouTubePlaylistUrl } from "@/lib/platforms/youtube";

export const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be at most 30 characters")
  .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
  .transform((v) => v.toLowerCase());

export const registerSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password is too long"),
  username: usernameSchema,
  displayName: z.string().trim().min(2, "Display name is required").max(50),
  referralCode: z.string().trim().max(32).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
});

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(2).max(50),
  username: usernameSchema,
  bio: z.string().trim().max(240).default(""),
  location: z.string().trim().max(80).optional(),
  avatarUrl: z.string().trim().url().optional().or(z.literal("")),
  isPublic: z.boolean(),
  socialLinks: z
    .object({
      instagram: z.string().trim().max(120).optional(),
      x: z.string().trim().max(120).optional(),
      youtube: z.string().trim().max(120).optional(),
      website: z.string().trim().max(120).optional(),
    })
    .optional(),
});

export const playlistInputSchema = z.object({
  externalUrl: z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      const parsed = parseYouTubePlaylistUrl(val);
      if (!parsed.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: parsed.error || "Invalid playlist URL",
        });
      }
    }),
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(100),
  description: z.string().trim().max(500).default(""),
  categorySlug: z.string().trim().min(1, "Please select a category"),
  coverGradient: z.string().trim().optional(),
  coverUrl: z.string().trim().url().optional().or(z.literal("")),
  tags: z.array(z.string().trim().min(1).max(24)).max(10).default([]),
  isPublic: z.boolean().default(true),
  collectionIds: z.array(z.string()).optional(),
});

export const playlistUpdateSchema = playlistInputSchema.partial();

export const collectionInputSchema = z.object({
  name: z.string().trim().min(2, "Collection name must be at least 2 characters").max(80),
  description: z.string().trim().max(300).default(""),
  coverGradient: z.string().trim().optional(),
  isPublic: z.boolean().default(true),
  isCarMode: z.boolean().default(false),
  isCollaborative: z.boolean().default(false),
});

export const reportInputSchema = z.object({
  targetType: z.enum(["playlist", "collection", "profile"]),
  targetId: z.string().min(1),
  reason: z.enum(["spam", "inappropriate", "copyright", "impersonation"]),
  details: z.string().trim().max(500).default(""),
});

export const checkoutSchema = z.object({
  tier: z.enum(["plus", "pro"]),
  billingCycle: z.enum(["monthly", "yearly"]),
});
