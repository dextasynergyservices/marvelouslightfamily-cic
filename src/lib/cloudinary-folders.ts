export const ALLOWED_CLOUDINARY_FOLDERS = [
	"mlfcic/hero",
	"mlfcic/services",
	"mlfcic/events",
	"mlfcic/blog",
	"mlfcic/programmes",
	"mlfcic/team",
	"mlfcic/partners",
	"mlfcic/attachments",
] as const;

export type CloudinaryFolder = (typeof ALLOWED_CLOUDINARY_FOLDERS)[number];
