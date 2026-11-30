import { config } from "dotenv";

config({ path: ".env.local" });

import { eq } from "drizzle-orm";
import { db } from "./index";
import {
	blogCategories,
	blogPosts,
	eventFormFields,
	events,
	navigationConfig,
	pageSections,
	pages,
	programmeFormFields,
	programmes,
	services,
	siteSettings,
} from "./schema";
import {
	SEED_BLOG_CATEGORIES,
	SEED_BLOG_POST,
	SEED_EVENTS,
	SEED_NAVIGATION,
	SEED_PAGES,
	SEED_PROGRAMME,
	SEED_SERVICES,
	SEED_SITE_SETTINGS,
} from "./seed-data";

export async function runSeed(): Promise<void> {
	// 1. Site Settings (singleton)
	await db
		.insert(siteSettings)
		.values(SEED_SITE_SETTINGS)
		.onConflictDoUpdate({
			target: siteSettings.id,
			set: {
				siteName: SEED_SITE_SETTINGS.siteName,
				tagline: SEED_SITE_SETTINGS.tagline,
				logoUrl: SEED_SITE_SETTINGS.logoUrl,
				logoAlt: SEED_SITE_SETTINGS.logoAlt,
				faviconUrl: SEED_SITE_SETTINGS.faviconUrl,
				contactPhone: SEED_SITE_SETTINGS.contactPhone,
				contactEmail: SEED_SITE_SETTINGS.contactEmail,
				venueName: SEED_SITE_SETTINGS.venueName,
				venueAddress: SEED_SITE_SETTINGS.venueAddress,
				openingHours: SEED_SITE_SETTINGS.openingHours,
				lotteryAttributionText: SEED_SITE_SETTINGS.lotteryAttributionText,
				themeTokensJson: SEED_SITE_SETTINGS.themeTokensJson,
				motionDefaultsJson: SEED_SITE_SETTINGS.motionDefaultsJson,
				announcementBarJson: SEED_SITE_SETTINGS.announcementBarJson,
				socialLinksJson: SEED_SITE_SETTINGS.socialLinksJson,
				seoDefaultsJson: SEED_SITE_SETTINGS.seoDefaultsJson,
			},
		});

	// 2. Services (7 official services including SEND Support Staff)
	const serviceIdBySlug = new Map<string, string>();
	for (const item of SEED_SERVICES) {
		const [row] = await db
			.insert(services)
			.values({
				...item,
				status: "published",
			})
			.onConflictDoUpdate({
				target: services.slug,
				set: {
					title: item.title,
					eyebrow: item.eyebrow,
					shortDescription: item.shortDescription,
					heroHeadline: item.heroHeadline,
					accentPhrase: item.accentPhrase,
					iconName: item.iconName,
					activityPillsJson: item.activityPillsJson,
					detailSectionsJson: item.detailSectionsJson,
					faqsJson: item.faqsJson,
					showInMegamenu: item.showInMegamenu,
					sortOrder: item.sortOrder,
					status: "published",
				},
			})
			.returning({ id: services.id, slug: services.slug });

		serviceIdBySlug.set(row.slug, row.id);
	}

	// 3. Flagship Programme + Form Fields
	const { formFields: progFields, ...progData } = SEED_PROGRAMME;
	const [programmeRow] = await db
		.insert(programmes)
		.values({
			...progData,
			status: "published",
		})
		.onConflictDoUpdate({
			target: programmes.slug,
			set: {
				title: progData.title,
				eyebrow: progData.eyebrow,
				tagline: progData.tagline,
				ageRange: progData.ageRange,
				scheduleText: progData.scheduleText,
				venueText: progData.venueText,
				summary: progData.summary,
				sanitizedHtml: progData.sanitizedHtml,
				sensoryAccessNotes: progData.sensoryAccessNotes,
				highlightsJson: progData.highlightsJson,
				isFeatured: progData.isFeatured,
				registrationEnabled: progData.registrationEnabled,
				capacity: progData.capacity,
				waitlistEnabled: progData.waitlistEnabled,
				confirmationMessage: progData.confirmationMessage,
				confirmationEmailNote: progData.confirmationEmailNote,
				status: "published",
			},
		})
		.returning({ id: programmes.id });

	for (const field of progFields) {
		await db
			.insert(programmeFormFields)
			.values({
				programmeId: programmeRow.id,
				...field,
			})
			.onConflictDoUpdate({
				target: [programmeFormFields.programmeId, programmeFormFields.fieldKey],
				set: {
					label: field.label,
					fieldType: field.fieldType,
					placeholder: field.placeholder ?? null,
					helperText: field.helperText ?? null,
					optionsJson: field.optionsJson ?? null,
					validationJson: field.validationJson ?? null,
					isRequired: field.isRequired,
					sortOrder: field.sortOrder,
				},
			});
	}

	// 4. Upcoming Events + Form Fields
	for (const evt of SEED_EVENTS) {
		const { formFields: evtFields, serviceSlug, ...evtData } = evt;
		const [eventRow] = await db
			.insert(events)
			.values({
				...evtData,
				programmeId: programmeRow.id,
				serviceId: serviceIdBySlug.get(serviceSlug) ?? null,
				status: "published",
			})
			.onConflictDoUpdate({
				target: events.slug,
				set: {
					title: evtData.title,
					eventType: evtData.eventType,
					summary: evtData.summary,
					sanitizedHtml: evtData.sanitizedHtml,
					sensoryAccessNotes: evtData.sensoryAccessNotes,
					startAt: evtData.startAt,
					endAt: evtData.endAt,
					venueName: evtData.venueName,
					venueAddress: evtData.venueAddress,
					isFeatured: evtData.isFeatured,
					registrationEnabled: evtData.registrationEnabled,
					capacity: evtData.capacity,
					waitlistEnabled: evtData.waitlistEnabled,
					confirmationMessage: evtData.confirmationMessage,
					confirmationEmailNote: evtData.confirmationEmailNote,
					programmeId: programmeRow.id,
					serviceId: serviceIdBySlug.get(serviceSlug) ?? null,
					status: "published",
				},
			})
			.returning({ id: events.id });

		for (const field of evtFields) {
			await db
				.insert(eventFormFields)
				.values({
					eventId: eventRow.id,
					...field,
				})
				.onConflictDoUpdate({
					target: [eventFormFields.eventId, eventFormFields.fieldKey],
					set: {
						label: field.label,
						fieldType: field.fieldType,
						placeholder: field.placeholder ?? null,
						helperText: field.helperText ?? null,
						optionsJson: field.optionsJson ?? null,
						validationJson: field.validationJson ?? null,
						isRequired: field.isRequired,
						sortOrder: field.sortOrder,
					},
				});
		}
	}

	// 5. Navigation & Megamenus (links Brilliant Minds Hub spotlight)
	for (const nav of SEED_NAVIGATION) {
		const featuredProgrammeId = nav.key === "resources_megamenu" ? programmeRow.id : null;
		await db
			.insert(navigationConfig)
			.values({
				...nav,
				featuredProgrammeId,
			})
			.onConflictDoUpdate({
				target: navigationConfig.key,
				set: {
					itemsJson: nav.itemsJson,
					ctaLabel: nav.ctaLabel,
					ctaHref: nav.ctaHref,
					featuredProgrammeId,
					megamenuHeaderJson: nav.megamenuHeaderJson,
					resourceCardsJson: nav.resourceCardsJson,
					footerColumnsJson: nav.footerColumnsJson,
				},
			});
	}

	// 6. Pages & Page Sections (100% CMS-driven, zero admin credentials)
	for (const pageDef of SEED_PAGES) {
		const [pageRow] = await db
			.insert(pages)
			.values({
				slug: pageDef.slug,
				title: pageDef.title,
				pageType: pageDef.pageType,
				status: "published",
				seoTitle: pageDef.seoTitle,
				seoDescription: pageDef.seoDescription,
				publishedAt: new Date(),
			})
			.onConflictDoUpdate({
				target: pages.slug,
				set: {
					title: pageDef.title,
					pageType: pageDef.pageType,
					seoTitle: pageDef.seoTitle,
					seoDescription: pageDef.seoDescription,
					status: "published",
				},
			})
			.returning({ id: pages.id });

		const existingSections = await db
			.select({ id: pageSections.id, sectionKey: pageSections.sectionKey })
			.from(pageSections)
			.where(eq(pageSections.pageId, pageRow.id));

		const existingByKey = new Map(existingSections.map((s) => [s.sectionKey, s.id]));

		for (const sec of pageDef.sections) {
			const existingId = existingByKey.get(sec.sectionKey);
			if (existingId) {
				await db
					.update(pageSections)
					.set({
						sectionType: sec.sectionType,
						sortOrder: sec.sortOrder,
						draftContentJson: sec.content,
						publishedContentJson: sec.content,
						status: "published",
					})
					.where(eq(pageSections.id, existingId));
			} else {
				await db.insert(pageSections).values({
					pageId: pageRow.id,
					sectionKey: sec.sectionKey,
					sectionType: sec.sectionType,
					sortOrder: sec.sortOrder,
					isVisible: true,
					status: "published",
					draftContentJson: sec.content,
					publishedContentJson: sec.content,
				});
			}
		}
	}

	// 7. Blog Categories & Welcome Post
	const catIdBySlug = new Map<string, string>();
	for (const cat of SEED_BLOG_CATEGORIES) {
		const [catRow] = await db
			.insert(blogCategories)
			.values(cat)
			.onConflictDoUpdate({
				target: blogCategories.slug,
				set: {
					name: cat.name,
					accentColor: cat.accentColor,
					sortOrder: cat.sortOrder,
				},
			})
			.returning({ id: blogCategories.id, slug: blogCategories.slug });
		catIdBySlug.set(catRow.slug, catRow.id);
	}

	const categoryId = catIdBySlug.get(SEED_BLOG_POST.categorySlug);
	if (categoryId) {
		const { categorySlug: _catSlug, ...postData } = SEED_BLOG_POST;
		await db
			.insert(blogPosts)
			.values({
				...postData,
				categoryId,
				status: "published",
			})
			.onConflictDoUpdate({
				target: blogPosts.slug,
				set: {
					title: postData.title,
					excerpt: postData.excerpt,
					sanitizedHtml: postData.sanitizedHtml,
					categoryId,
					authorName: postData.authorName,
					authorRole: postData.authorRole,
					readingMinutes: postData.readingMinutes,
					isFeatured: postData.isFeatured,
					publishedAt: postData.publishedAt,
					status: "published",
				},
			});
	}
}

if (import.meta.main) {
	runSeed()
		.then(() => {
			console.log(
				`Seeded Marvellous Light Family CIC CMS cleanly: ${SEED_SERVICES.length} services, ${SEED_PAGES.length} pages, ${SEED_EVENTS.length} events, 1 flagship programme.`,
			);
			process.exit(0);
		})
		.catch((error) => {
			console.error("Failed to seed database:", error);
			process.exit(1);
		});
}
