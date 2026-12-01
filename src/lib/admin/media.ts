import { z } from "zod";
import { ALLOWED_CLOUDINARY_FOLDERS } from "@/lib/cloudinary-folders";

export const createMediaAssetSchema = z.object({
	publicId: z.string().trim().min(1).max(240),
	secureUrl: z.string().trim().url().startsWith("https://"),
	resourceType: z.enum(["image", "video", "raw"]).default("image"),
	format: z.string().trim().max(24).optional(),
	width: z.number().int().positive().nullable().optional(),
	height: z.number().int().positive().nullable().optional(),
	bytes: z.number().int().positive(),
	folder: z.enum(ALLOWED_CLOUDINARY_FOLDERS),
	altText: z.string().trim().min(2, "Accessibility alt text is required").max(240),
	caption: z.string().trim().max(300).optional(),
});

export type CreateMediaAssetInput = z.infer<typeof createMediaAssetSchema>;
