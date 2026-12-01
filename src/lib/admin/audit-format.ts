const ACTION_LABELS: Record<string, string> = {
	"admin.initial_setup": "Completed Initial Portal Setup",
	"admin.login": "Signed In to Admin Portal",
	"admin.accept_invitation": "Accepted Staff Invitation",
	"staff.invite": "Sent Staff Invitation",
	"staff.invite_revoke": "Revoked Staff Invitation",
	"staff.update": "Updated Staff Account",
	"settings.update": "Updated Global Site Settings",
	"navigation.update": "Updated Website Navigation",
	"media.create": "Uploaded Media Asset",
	"media.delete": "Deleted Media Asset",
	"page.create": "Created Custom Page",
	"page.draft_save": "Saved Page Draft",
	"page.publish": "Published Page Changes",
	"page.delete": "Deleted Custom Page",
	"service.create": "Created Service",
	"service.update": "Updated Service",
	"service.delete": "Deleted Service",
	"blog.create": "Created Blog Article",
	"blog.update": "Updated Blog Article",
	"blog.delete": "Deleted Blog Article",
	"blog_category.create": "Created Blog Category",
	"blog_category.delete": "Deleted Blog Category",
	"programme.create": "Created Programme",
	"programme.update": "Updated Programme Settings",
	"programme.delete": "Deleted Programme",
	"programme.fields_update": "Updated Programme Form Questions",
	"programme_registration.update": "Updated Programme Registration",
	"programme.email_broadcast": "Emailed Programme Registrants",
	"event.create": "Created Event",
	"event.update": "Updated Event Settings",
	"event.delete": "Deleted Event",
	"event.fields_update": "Updated Event Form Questions",
	"event_registration.update": "Updated Event Registration",
	"event.email_broadcast": "Emailed Event Registrants",
	"submission.update": "Updated Contact Enquiry",
	"submission.delete": "Deleted Contact Enquiry",
};

const ENTITY_LABELS: Record<string, string> = {
	user: "Staff Account",
	staff_invitation: "Staff Invitation",
	site_settings: "Site Settings",
	navigation_config: "Navigation Menu",
	media_assets: "Media Library",
	page: "Website Page",
	service: "Support Service",
	blog_post: "Blog Article",
	blog_category: "Blog Category",
	programme: "Programme",
	programme_registration: "Programme Booking",
	event: "Event",
	event_registration: "Event Booking",
	contact_submission: "Contact Enquiry",
};

function toReadableTitle(raw: string): string {
	return raw.replace(/[._-]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

/** Converts technical audit action keys (e.g. `staff.invite_revoke`) into plain staff English. */
export function formatAuditAction(action: string): string {
	return ACTION_LABELS[action] ?? toReadableTitle(action);
}

/** Converts internal DB table/entity keys (e.g. `staff_invitation`) into readable labels. */
export function formatAuditEntityType(entityType: string): string {
	return ENTITY_LABELS[entityType] ?? toReadableTitle(entityType);
}
