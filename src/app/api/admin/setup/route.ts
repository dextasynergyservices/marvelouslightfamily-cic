import { handleAdminSetupPost } from "@/lib/admin/auth-helpers";

export async function POST(request: Request) {
	return handleAdminSetupPost(request);
}
