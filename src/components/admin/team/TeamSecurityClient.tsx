"use client";

import { KeyRound, Loader2, MailPlus, Shield, ShieldOff, Trash2, UserCheck, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { AdminDataTable, type AdminDataTableColumn } from "@/components/admin/AdminDataTable";
import {
	type AdminRowActionItem,
	AdminRowActionsMenu,
} from "@/components/admin/AdminRowActionsMenu";
import { ADMIN_INPUT_CLASS, FieldGroup } from "@/components/admin/SectionEditors/EditorPrimitives";
import { formatAuditAction, formatAuditEntityType } from "@/lib/admin/audit-format";
import { cn } from "@/lib/utils";

export interface StaffAccountRow {
	id: string;
	name: string;
	email: string;
	role: "admin" | "editor";
	isActive: boolean;
	createdAt: string;
}

export interface StaffInviteRow {
	id: string;
	email: string;
	role: "admin" | "editor";
	expiresAt: string;
	acceptedAt: string | null;
	createdAt: string;
}

export interface AuditLogRow {
	id: string;
	actorEmail: string;
	action: string;
	entityType: string;
	entityId: string | null;
	ipAddress: string | null;
	createdAt: string;
}

export function TeamSecurityClient({
	currentUserId,
	initialUsers,
	initialInvites,
	initialLogs,
	defaultTab = "team",
}: {
	currentUserId: string;
	initialUsers: StaffAccountRow[];
	initialInvites: StaffInviteRow[];
	initialLogs: AuditLogRow[];
	defaultTab?: "team" | "invites" | "audit";
}) {
	const router = useRouter();
	const [activeTab, setActiveTab] = useState<"team" | "invites" | "audit">(defaultTab);
	const [users, setUsers] = useState(initialUsers);
	const [invites, setInvites] = useState(initialInvites);
	const [inviteModalOpen, setInviteModalOpen] = useState(false);
	const [inviteEmail, setInviteEmail] = useState("");
	const [inviteRole, setInviteRole] = useState<"admin" | "editor">("editor");
	const [sendingInvite, setSendingInvite] = useState(false);

	async function handleUserPatch(
		targetUser: StaffAccountRow,
		patch: { role?: "admin" | "editor"; isActive?: boolean; revokeSessions?: boolean },
		successMsg: string,
	) {
		try {
			const res = await fetch(`/api/admin/users/${targetUser.id}`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(patch),
			});
			const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to update staff account.");
				return;
			}
			setUsers((prev) =>
				prev.map((u) =>
					u.id === targetUser.id
						? {
								...u,
								role: patch.role ?? u.role,
								isActive: patch.isActive ?? u.isActive,
							}
						: u,
				),
			);
			toast.success(successMsg);
			router.refresh();
		} catch {
			toast.error("Network error while updating staff account.");
		}
	}

	async function handleSendInvite(e: FormEvent) {
		e.preventDefault();
		setSendingInvite(true);
		try {
			const res = await fetch("/api/admin/invitations", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
			});
			const json = (await res.json().catch(() => null)) as {
				invitation?: {
					id: string;
					email: string;
					role: "admin" | "editor";
					expiresAt: string;
					acceptedAt: string | null;
					createdAt: string;
				};
				error?: string;
			} | null;
			const createdInvite = json?.invitation;
			if (!res.ok || !createdInvite) {
				toast.error(json?.error ?? "Unable to send invitation.");
				return;
			}
			setInvites((prev) => [createdInvite, ...prev]);
			setInviteEmail("");
			setInviteModalOpen(false);
			setActiveTab("invites");
			toast.success(`Invitation emailed to ${createdInvite.email}.`);
			router.refresh();
		} catch {
			toast.error("Network error while sending invitation.");
		} finally {
			setSendingInvite(false);
		}
	}

	async function handleRevokeInvite(invite: StaffInviteRow) {
		try {
			const res = await fetch(`/api/admin/invitations/${invite.id}`, { method: "DELETE" });
			const json = (await res.json().catch(() => null)) as { error?: string } | null;
			if (!res.ok) {
				toast.error(json?.error ?? "Unable to revoke invitation.");
				return;
			}
			setInvites((prev) => prev.filter((item) => item.id !== invite.id));
			toast.success(`Revoked invitation for ${invite.email}.`);
			router.refresh();
		} catch {
			toast.error("Network error while revoking invitation.");
		}
	}

	const userColumns: AdminDataTableColumn<StaffAccountRow>[] = [
		{
			id: "name",
			header: "Staff Member",
			accessor: (row) => `${row.name} ${row.email}`,
			renderCell: (row) => (
				<div>
					<p className="font-semibold text-ink">
						{row.name} {row.id === currentUserId ? "(You)" : ""}
					</p>
					<p className="text-xs text-ink-muted">{row.email}</p>
				</div>
			),
		},
		{
			id: "role",
			header: "Role",
			accessor: (row) => row.role,
			renderCell: (row) => (
				<span
					className={cn(
						"inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
						row.role === "admin"
							? "bg-brand-plum/15 text-brand-plum"
							: "bg-brand-teal/15 text-brand-teal",
					)}
				>
					{row.role}
				</span>
			),
		},
		{
			id: "status",
			header: "Account Status",
			accessor: (row) => (row.isActive ? "active" : "disabled"),
			renderCell: (row) => (
				<span
					className={cn(
						"inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
						row.isActive
							? "bg-brand-teal/15 text-brand-teal"
							: "bg-brand-coral/15 text-brand-coral",
					)}
				>
					{row.isActive ? "Active" : "Deactivated"}
				</span>
			),
		},
		{
			id: "actions",
			header: "Actions",
			enableSorting: false,
			accessor: (row) => row.id,
			renderCell: (row) => {
				const items: AdminRowActionItem[] = [
					{
						id: "role",
						label: row.role === "admin" ? "Switch to Editor" : "Promote to Admin",
						icon: <Shield className="size-3.5" aria-hidden="true" />,
						onClick: () =>
							void handleUserPatch(
								row,
								{ role: row.role === "admin" ? "editor" : "admin" },
								`Updated ${row.name}'s role.`,
							),
					},
					{
						id: "revoke",
						label: "Revoke Active Sessions",
						icon: <KeyRound className="size-3.5" aria-hidden="true" />,
						onClick: () =>
							void handleUserPatch(
								row,
								{ revokeSessions: true },
								`Signed out active sessions for ${row.name}.`,
							),
					},
				];
				if (row.id !== currentUserId) {
					items.push({
						id: "toggle-active",
						label: row.isActive ? "Deactivate Account" : "Reactivate Account",
						icon: row.isActive ? (
							<ShieldOff className="size-3.5" aria-hidden="true" />
						) : (
							<UserCheck className="size-3.5" aria-hidden="true" />
						),
						onClick: () =>
							void handleUserPatch(
								row,
								{ isActive: !row.isActive },
								row.isActive ? `Deactivated ${row.name}.` : `Reactivated ${row.name}.`,
							),
						destructive: row.isActive,
						confirm: row.isActive
							? {
									title: `Deactivate ${row.name}'s account?`,
									description: `${row.email} will immediately lose access to the Admin portal and active sessions will be signed out.`,
									confirmLabel: "Deactivate Account",
								}
							: undefined,
					});
				}
				return <AdminRowActionsMenu label={`Actions for ${row.name}`} items={items} />;
			},
		},
	];

	const inviteColumns: AdminDataTableColumn<StaffInviteRow>[] = [
		{
			id: "email",
			header: "Invited Email",
			accessor: (row) => row.email,
		},
		{
			id: "role",
			header: "Assigned Role",
			accessor: (row) => row.role,
			renderCell: (row) => <span className="capitalize">{row.role}</span>,
		},
		{
			id: "state",
			header: "Invite State",
			accessor: (row) => (row.acceptedAt ? "accepted" : "pending"),
			renderCell: (row) => (
				<span
					className={cn(
						"inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
						row.acceptedAt ? "bg-brand-teal/15 text-brand-teal" : "bg-brand-gold/25 text-ink",
					)}
				>
					{row.acceptedAt ? "Accepted" : "Pending"}
				</span>
			),
		},
		{
			id: "actions",
			header: "Actions",
			enableSorting: false,
			accessor: (row) => row.id,
			renderCell: (row) => (
				<AdminRowActionsMenu
					label={`Actions for ${row.email}`}
					items={[
						{
							id: "revoke",
							label: "Revoke / Delete Invite",
							icon: <Trash2 className="size-3.5" aria-hidden="true" />,
							onClick: () => void handleRevokeInvite(row),
							destructive: true,
							confirm: {
								title: "Revoke staff invitation?",
								description: `This removes the pending ${row.role} invitation for ${row.email}. Their invite link will immediately stop working.`,
								confirmLabel: "Revoke Invite",
							},
						},
					]}
				/>
			),
		},
	];

	const logColumns: AdminDataTableColumn<AuditLogRow>[] = [
		{
			id: "action",
			header: "Activity",
			accessor: (row) =>
				`${formatAuditAction(row.action)} ${formatAuditEntityType(row.entityType)} ${row.actorEmail}`,
			renderCell: (row) => (
				<div>
					<p className="text-xs font-semibold text-ink">{formatAuditAction(row.action)}</p>
					<p className="text-xs text-ink-muted">
						{formatAuditEntityType(row.entityType)}
						{row.entityId ? ` · ${row.entityId}` : ""}
					</p>
				</div>
			),
		},
		{
			id: "actorEmail",
			header: "Actor",
			accessor: (row) => row.actorEmail,
		},
		{
			id: "createdAt",
			header: "Timestamp",
			accessor: (row) => row.createdAt,
			renderCell: (row) => (
				<span className="text-xs text-ink-muted" suppressHydrationWarning>
					{new Date(row.createdAt).toLocaleString("en-GB")}
				</span>
			),
		},
	];

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 rounded-[24px] bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-plum uppercase">
						Administrator Access Control
					</p>
					<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
						Team, Invitations &amp; Audit Logs
					</h1>
					<p className="mt-1 text-sm text-ink-muted">
						Invite staff via secure single-use email links, manage roles, and audit all CMS changes.
					</p>
				</div>
				<button
					type="button"
					onClick={() => setInviteModalOpen(true)}
					className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-white shadow-2xs hover:opacity-90"
				>
					<MailPlus className="size-4" aria-hidden="true" />
					Invite Staff Member
				</button>
			</div>

			<div className="flex flex-nowrap gap-2 overflow-x-auto pb-1">
				{(
					[
						["team", `Staff Accounts (${users.length})`],
						["invites", `Email Invitations (${invites.length})`],
						["audit", `Audit Trail (${initialLogs.length})`],
					] as const
				).map(([id, label]) => (
					<button
						key={id}
						type="button"
						onClick={() => setActiveTab(id)}
						className={cn(
							"shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors",
							activeTab === id
								? "bg-ink text-white"
								: "bg-white text-ink/75 shadow-2xs hover:bg-brand-ice-soft",
						)}
					>
						{label}
					</button>
				))}
			</div>

			{activeTab === "team" ? (
				<AdminDataTable
					title="Staff Accounts"
					rows={users}
					columns={userColumns}
					searchPlaceholder="Search staff name or email..."
					csvFilename="mlfcic-staff-accounts.csv"
				/>
			) : null}

			{activeTab === "invites" ? (
				<AdminDataTable
					title="Email Invitations"
					rows={invites}
					columns={inviteColumns}
					searchPlaceholder="Search invited email..."
					csvFilename="mlfcic-staff-invitations.csv"
				/>
			) : null}

			{activeTab === "audit" ? (
				<AdminDataTable
					title="Chronological Security & CMS Audit Log"
					rows={initialLogs}
					columns={logColumns}
					searchPlaceholder="Filter by actor, action, or entity..."
					csvFilename="mlfcic-audit-logs.csv"
				/>
			) : null}

			{inviteModalOpen ? (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
					role="dialog"
					aria-modal="true"
					aria-labelledby="invite-staff-title"
				>
					<div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl sm:p-8">
						<div className="flex items-start justify-between">
							<div>
								<p className="text-xs font-semibold tracking-widest text-brand-plum uppercase">
									Staff Onboarding
								</p>
								<h2 id="invite-staff-title" className="mt-1 text-xl font-normal text-ink">
									Invite Staff via Email
								</h2>
							</div>
							<button
								type="button"
								onClick={() => setInviteModalOpen(false)}
								className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-smoke text-ink-muted"
							>
								<X className="size-4" aria-hidden="true" />
							</button>
						</div>

						<form onSubmit={handleSendInvite} className="mt-5 space-y-4">
							<FieldGroup label="Work Email Address">
								<input
									type="email"
									required
									value={inviteEmail}
									onChange={(e) => setInviteEmail(e.target.value)}
									placeholder="colleague@marvellouslightfamily.org"
									className={ADMIN_INPUT_CLASS}
								/>
							</FieldGroup>
							<FieldGroup label="Role">
								<select
									value={inviteRole}
									onChange={(e) => setInviteRole(e.target.value as "admin" | "editor")}
									className={ADMIN_INPUT_CLASS}
								>
									<option value="editor">Editor (Pages, Blog, Services, Events, Programmes)</option>
									<option value="admin">Administrator (Full Access + Settings &amp; Team)</option>
								</select>
							</FieldGroup>
							<div className="flex justify-end gap-2 pt-2">
								<button
									type="button"
									onClick={() => setInviteModalOpen(false)}
									className="rounded-full border border-ink/15 px-5 py-2 text-xs font-medium text-ink"
								>
									Cancel
								</button>
								<button
									type="submit"
									disabled={sendingInvite}
									className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-5 py-2 text-xs font-semibold text-white"
								>
									{sendingInvite ? (
										<Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
									) : (
										<MailPlus className="size-3.5" aria-hidden="true" />
									)}
									Send 48h Invite Link
								</button>
							</div>
						</form>
					</div>
				</div>
			) : null}
		</div>
	);
}
