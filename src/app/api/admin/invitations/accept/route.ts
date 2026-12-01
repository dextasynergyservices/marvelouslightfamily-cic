import { handleAcceptInvitePost } from "@/lib/admin/auth-helpers";

export async function POST(request: Request) {
	return handleAcceptInvitePost(request);
}
