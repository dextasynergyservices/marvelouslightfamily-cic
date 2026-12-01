import { handleAdminLoginPost } from "@/lib/admin/auth-helpers";

export async function POST(request: Request) {
	return handleAdminLoginPost(request);
}
