import { handleResourceRegistration } from "@/lib/registration/register";

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
	const { slug } = await context.params;
	return handleResourceRegistration(request, "programme", slug);
}
