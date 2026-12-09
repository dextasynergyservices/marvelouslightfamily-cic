import type {
	AnnouncementBarConfig,
	FooterColumn,
	MegamenuHeaderConfig,
	MegamenuResourceCard,
	MotionDefaults,
	NavItem,
	SeoDefaults,
	SocialLink,
	ThemeTokens,
} from "@/db/schema/cms";
import type {
	FaqItem,
	GalleryMediaItem,
	ProgrammeHighlight,
	ServiceDetailSection,
} from "@/db/schema/content";
import type { FieldValidationRules } from "@/db/schema/events";
import { INITIAL_VACANCY, WORK_WITH_US_HREF } from "@/lib/send-vacancy";
import type { PageSectionContent } from "@/lib/validators/sections";

export const SEED_SITE_SETTINGS: {
	id: string;
	siteName: string;
	tagline: string;
	logoUrl: string | null;
	logoAlt: string;
	faviconUrl: string | null;
	contactPhone: string;
	contactEmail: string;
	venueName: string;
	venueAddress: string;
	openingHours: string;
	lotteryAttributionText: string;
	lotteryLogoUrl: string | null;
	themeTokensJson: ThemeTokens;
	motionDefaultsJson: MotionDefaults;
	announcementBarJson: AnnouncementBarConfig;
	socialLinksJson: SocialLink[];
	seoDefaultsJson: SeoDefaults;
} = {
	id: "default",
	siteName: "Marvellous Light Family CIC",
	tagline: "Creating spaces where every child is valued, supported and able to thrive",
	logoUrl: "/images/logo-color.png",
	logoAlt: "Marvellous Light Family CIC logo",
	faviconUrl: "/images/logo-color.png",
	contactPhone: "07574 321897",
	contactEmail: "marvellouslightfamilycic@gmail.com",
	venueName: "Kingstanding Methodist Church Centre",
	venueAddress: "371 Kings Rd, Kingstanding, Birmingham B44 0TF",
	openingHours: "Thursdays & Fridays, 4:00 PM – 6:00 PM (Ages 6–12)",
	lotteryAttributionText: "Supported by The National Lottery Community Fund",
	lotteryLogoUrl: null,
	themeTokensJson: {
		brandNavy: "#77498a",
		brandMidnight: "#4e2d5c",
		brandTeal: "#13a5b8",
		brandTealLight: "#32bed0",
		brandTealDark: "#0e8291",
		brandSky: "#13a5b8",
		brandIce: "#e2f5f8",
		brandIceSoft: "#f4fbfd",
		brandGold: "#ee9f0b",
	},
	motionDefaultsJson: {
		customCursorEnabled: true,
		smoothScrollEnabled: true,
		reducedMotionRespect: true,
	},
	announcementBarJson: {
		enabled: true,
		text: "Brilliant Minds Family Hub • Weekly Thursdays & Fridays, 4:00 PM – 6:00 PM (Ages 6–12) • No formal diagnosis needed",
		ctaLabel: "Register Now",
		ctaHref: "/programmes/brilliant-minds-family-hub",
		bgColor: "#77498a",
	},
	socialLinksJson: [
		{ platform: "email", label: "Email Us", href: "mailto:marvellouslightfamilycic@gmail.com" },
		{ platform: "phone", label: "Call 07574 321897", href: "tel:07574321897" },
	],
	seoDefaultsJson: {
		titleTemplate: "%s | Marvellous Light Family CIC",
		defaultTitle: "Marvellous Light Family CIC | Brilliant Minds Family Hub",
		defaultDescription:
			"Creating spaces where every child is valued, supported and able to thrive. Inclusive SEND, sensory, creative, social and parent support activities in Kingstanding, Birmingham.",
	},
};

export const SEED_NAVIGATION: {
	key: "header" | "services_megamenu" | "resources_megamenu" | "footer";
	itemsJson: NavItem[];
	ctaLabel: string | null;
	ctaHref: string | null;
	megamenuHeaderJson: MegamenuHeaderConfig | null;
	resourceCardsJson: MegamenuResourceCard[] | null;
	footerColumnsJson: FooterColumn[] | null;
}[] = [
	{
		key: "header",
		itemsJson: [
			{ id: "nav-home", label: "Home", href: "/", kind: "link", isVisible: true, sortOrder: 1 },
			{
				id: "nav-about",
				label: "About",
				href: "/about",
				kind: "link",
				isVisible: true,
				sortOrder: 2,
			},
			{
				id: "nav-services",
				label: "Services",
				href: "/services",
				kind: "services_megamenu",
				isVisible: true,
				sortOrder: 3,
			},
			{
				id: "nav-resources",
				label: "Resources",
				href: "/programmes",
				kind: "resources_megamenu",
				isVisible: true,
				sortOrder: 4,
			},
			{
				id: "nav-contact",
				label: "Contact",
				href: "/contact",
				kind: "link",
				isVisible: true,
				sortOrder: 5,
			},
		],
		ctaLabel: "Register / Get Involved",
		ctaHref: "/programmes/brilliant-minds-family-hub",
		megamenuHeaderJson: null,
		resourceCardsJson: null,
		footerColumnsJson: null,
	},
	{
		key: "services_megamenu",
		itemsJson: [],
		ctaLabel: "View All Services",
		ctaHref: "/services",
		megamenuHeaderJson: {
			eyebrow: "Our Services",
			subtitle:
				"Inclusive, strengths-based support for children, young people and families — no formal diagnosis required.",
			ctaLabel: "See All Services",
			ctaHref: "/services",
		},
		resourceCardsJson: null,
		footerColumnsJson: null,
	},
	{
		key: "resources_megamenu",
		itemsJson: [],
		ctaLabel: "Explore Programmes",
		ctaHref: "/programmes",
		megamenuHeaderJson: {
			eyebrow: "Resources & Hubs",
			subtitle: "Explore stories, upcoming community workshops, and our weekly family hub.",
		},
		resourceCardsJson: [
			{
				id: "res-blog",
				eyebrow: "Articles & Guides",
				title: "Blog",
				description: "Practical insights on SEND inclusion, sensory support, and family wellbeing.",
				href: "/blog",
				iconName: "BookOpen",
			},
			{
				id: "res-events",
				eyebrow: "Workshops & Sessions",
				title: "Events",
				description: "Upcoming parent workshops, community sessions, and online registration.",
				href: "/events",
				badgeText: "Registration Open",
				iconName: "CalendarDays",
			},
			{
				id: "res-programmes",
				eyebrow: "Ongoing Hubs",
				title: "Programmes",
				description:
					"Weekly community programmes including Brilliant Minds Family Hub for ages 6–12.",
				href: "/programmes",
				badgeText: "Weekly Hub",
				iconName: "HeartHandshake",
			},
		],
		footerColumnsJson: null,
	},
	{
		key: "footer",
		itemsJson: [],
		ctaLabel: null,
		ctaHref: null,
		megamenuHeaderJson: null,
		resourceCardsJson: null,
		footerColumnsJson: [
			{
				id: "col-services",
				heading: "Services",
				links: [
					{ label: "All Services", href: "/services" },
					{ label: "Sensory Activities", href: "/services/sensory-activities" },
					{ label: "Creative Arts & Crafts", href: "/services/creative-arts-and-crafts" },
					{ label: "SEND Support Staff", href: "/services/send-support-staff" },
				],
			},
			{
				id: "col-explore",
				heading: "Resources & About",
				links: [
					{ label: "Work With Us", href: WORK_WITH_US_HREF },
					{ label: "About Us", href: "/about" },
					{ label: "Blog", href: "/blog" },
					{ label: "Events", href: "/events" },
					{ label: "Programmes", href: "/programmes" },
				],
			},
			{
				id: "col-policies",
				heading: "Safeguarding & Policies",
				links: [
					{ label: "Safeguarding", href: "/safeguarding" },
					{ label: "Privacy Notice", href: "/privacy" },
					{ label: "Terms of Use", href: "/terms" },
					{ label: "Contact Us", href: "/contact" },
				],
			},
		],
	},
];

export interface SeedServiceItem {
	slug: string;
	title: string;
	eyebrow: string;
	shortDescription: string;
	heroHeadline: string;
	accentPhrase: string;
	iconName: string;
	activityPillsJson: string[];
	detailSectionsJson: ServiceDetailSection;
	faqsJson: FaqItem[];
	showInMegamenu: boolean;
	sortOrder: number;
}

export const SEED_SERVICES: SeedServiceItem[] = [
	{
		slug: "sensory-activities",
		title: "Sensory Activities",
		eyebrow: "Sensory Inclusion",
		shortDescription:
			"Calm, tactile and multi-sensory stations designed around sensory processing differences so every child can regulate, explore and participate comfortably.",
		heroHeadline: "Thoughtful sensory activities shaped around each child",
		accentPhrase: "sensory activities",
		iconName: "Sun",
		activityPillsJson: [
			"Tactile play stations",
			"Sensory processing support",
			"Calm regulation zones",
			"No diagnosis required",
		],
		detailSectionsJson: {
			eyebrow: "What's Included",
			heading: "Safe sensory exploration at each child's pace",
			items: [
				{
					title: "Multi-Sensory Exploration",
					description:
						"Hands-on tactile trays, soft lighting, sound-aware spaces, and visual discovery activities.",
					iconName: "Sun",
				},
				{
					title: "Regulation & Quiet Spaces",
					description:
						"Gentle break-out corners where children can step back, decompress, and rejoin when ready.",
					iconName: "Heart",
				},
				{
					title: "Strengths-Based Participation",
					description:
						"Activities adapted to individual sensory profiles—helping children feel safe and confident.",
					iconName: "Smile",
				},
			],
			outcomesHeading: "How this supports children & families",
			outcomes: [
				"Reduces sensory overwhelm in community spaces",
				"Builds confidence to try new experiences safely",
				"Supports children with Autism, ADHD and sensory processing differences",
			],
		},
		faqsJson: [
			{
				question: "Does my child need a formal diagnosis to join sensory activities?",
				answer:
					"No. A child does not need a formal diagnosis to benefit from our welcoming and inclusive environment.",
			},
		],
		showInMegamenu: true,
		sortOrder: 1,
	},
	{
		slug: "creative-arts-and-crafts",
		title: "Creative Arts & Crafts",
		eyebrow: "Self-Expression",
		shortDescription:
			"Expressive arts, painting, making and hands-on craft sessions where children discover their strengths and express themselves without judgement.",
		heroHeadline: "Creative arts and crafts that celebrate self-expression",
		accentPhrase: "self-expression",
		iconName: "Palette",
		activityPillsJson: [
			"Creative arts & crafts",
			"Mixed-media making",
			"Confidence building",
			"Child-led creativity",
		],
		detailSectionsJson: {
			eyebrow: "What's Included",
			heading: "Hands-on making built around what children enjoy",
			items: [
				{
					title: "Accessible Art Materials",
					description:
						"Adaptive tools, varied textures and open-ended creative invitations with zero pressure.",
					iconName: "Palette",
				},
				{
					title: "Collaborative Projects",
					description:
						"Shared group murals and seasonal crafts that spark natural conversations and friendships.",
					iconName: "Users",
				},
				{
					title: "Pride & Ownership",
					description:
						"Children take home their creations and experience genuine pride in their talents.",
					iconName: "Award",
				},
			],
			outcomesHeading: "Core outcomes",
			outcomes: [
				"Promotes creativity and authentic self-expression",
				"Supports fine motor confidence and focus",
				"Encourages positive peer interaction side by side",
			],
		},
		faqsJson: [
			{
				question: "Are all craft supplies provided?",
				answer: "Yes, all materials are provided at our weekly sessions and community workshops.",
			},
		],
		showInMegamenu: true,
		sortOrder: 2,
	},
	{
		slug: "learning-and-life-skills",
		title: "Learning & Life Skills",
		eyebrow: "Independence & Growth",
		shortDescription:
			"Practical learning, cooking and everyday life-skills activities that nurture independence, confidence and self-esteem.",
		heroHeadline: "Practical learning and life skills for everyday confidence",
		accentPhrase: "life skills",
		iconName: "Lightbulb",
		activityPillsJson: [
			"Learning & development",
			"Cooking & life skills",
			"Independence",
			"Confidence building",
		],
		detailSectionsJson: {
			eyebrow: "What's Included",
			heading: "Building practical skills through joyful, supported activities",
			items: [
				{
					title: "Cooking & Kitchen Skills",
					description:
						"Simple, safe food preparation sessions that build sensory familiarity and everyday independence.",
					iconName: "Utensils",
				},
				{
					title: "Supported Learning Games",
					description:
						"Playful problem-solving and literacy/numeracy-friendly games free from classroom pressure.",
					iconName: "Lightbulb",
				},
				{
					title: "Everyday Independence",
					description:
						"Guided routines, turn-taking, and confidence-building tasks tailored to each child.",
					iconName: "CheckCircle2",
				},
			],
			outcomesHeading: "Core outcomes",
			outcomes: [
				"Encourages practical independence and everyday life skills",
				"Strengthens self-esteem through achievable wins",
				"Welcomes children with dyslexia, dyspraxia and learning needs",
			],
		},
		faqsJson: [
			{
				question: "How are cooking activities adapted for dietary or sensory needs?",
				answer:
					"Parents and carers can note dietary needs, allergies and sensory preferences right inside our registration form.",
			},
		],
		showInMegamenu: true,
		sortOrder: 3,
	},
	{
		slug: "play-and-social-opportunities",
		title: "Play & Social Opportunities",
		eyebrow: "Connection & Wellbeing",
		shortDescription:
			"Communication-friendly play, physical movement, emotional wellbeing activities and supported social interaction where friendships flourish naturally.",
		heroHeadline: "Play and social opportunities built for genuine belonging",
		accentPhrase: "genuine belonging",
		iconName: "Smile",
		activityPillsJson: [
			"Communication & social",
			"Supported interaction",
			"Physical & movement",
			"Emotional wellbeing",
		],
		detailSectionsJson: {
			eyebrow: "What's Included",
			heading: "Supported play that meets every child where they are",
			items: [
				{
					title: "Supported Social Interaction",
					description:
						"Gentle facilitation helping children connect, share interests and build real friendships.",
					iconName: "Users",
				},
				{
					title: "Physical & Movement Play",
					description:
						"Active games and inclusive movement supporting regulation, coordination and joy.",
					iconName: "Activity",
				},
				{
					title: "Emotional Wellbeing",
					description:
						"Warm, safe spaces where children feel accepted for who they are and heard with compassion.",
					iconName: "Heart",
				},
			],
			outcomesHeading: "Core outcomes",
			outcomes: [
				"Builds social connection and lasting friendships",
				"Supports speech, language and communication needs",
				"Promotes emotional wellbeing and reduced isolation",
			],
		},
		faqsJson: [
			{
				question: "What if my child finds group play overwhelming at first?",
				answer:
					"Our team takes a child-centred approach—children are never forced into group play and are supported gently at their own comfort level.",
			},
		],
		showInMegamenu: true,
		sortOrder: 4,
	},
	{
		slug: "parent-workshops-and-support",
		title: "Parent Workshops & Support",
		eyebrow: "For Parents & Carers",
		shortDescription:
			"Practical workshops, peer support circles and shared lived experience so parents and carers never have to navigate challenges alone.",
		heroHeadline: "Supporting parents and carers alongside their children",
		accentPhrase: "parents and carers",
		iconName: "HeartHandshake",
		activityPillsJson: [
			"Parent & carer workshops",
			"Peer relationships",
			"Home strategies",
			"Reduced isolation",
		],
		detailSectionsJson: {
			eyebrow: "What's Included",
			heading: "You do not have to navigate every challenge alone",
			items: [
				{
					title: "Meet Other Families",
					description:
						"Warm drop-in conversations where parents and carers build supportive local relationships.",
					iconName: "Coffee",
				},
				{
					title: "Practical Workshops",
					description:
						"Accessible workshops sharing strategies that help at home around sensory needs, routines and communication.",
					iconName: "Presentation",
				},
				{
					title: "Shared Understanding",
					description:
						"A judgement-free community space where lived experience is listened to and respected.",
					iconName: "HeartHandshake",
				},
			],
			outcomesHeading: "How this helps families",
			outcomes: [
				"Reduces isolation for parents and carers",
				"Builds parent/carer confidence with practical home strategies",
				"Strengthens community connections across Kingstanding and Birmingham",
			],
		},
		faqsJson: [
			{
				question: "Can parents stay during Brilliant Minds Family Hub sessions?",
				answer:
					"Yes! Our Hub is designed for children and families to connect, share experiences and access support together.",
			},
		],
		showInMegamenu: true,
		sortOrder: 5,
	},
	{
		slug: "signposting-to-local-services",
		title: "Signposting to Local Services",
		eyebrow: "Guidance & Pathways",
		shortDescription:
			"Clear, compassionate information, informal guidance and signposting connecting families to schools, professionals and trusted local services.",
		heroHeadline: "Informal guidance and signposting to trusted local support",
		accentPhrase: "local support",
		iconName: "Compass",
		activityPillsJson: [
			"Information & guidance",
			"Local service signposting",
			"School partnerships",
			"Community referrals",
		],
		detailSectionsJson: {
			eyebrow: "What's Included",
			heading: "Connecting families, schools and community partners",
			items: [
				{
					title: "Practical Information",
					description:
						"Accessible explanations of local SEND pathways, support groups and community resources.",
					iconName: "BookOpen",
				},
				{
					title: "Tailored Signposting",
					description:
						"Warm introductions to appropriate local services aligned with your family's goals.",
					iconName: "Compass",
				},
				{
					title: "Collaborative Partnerships",
					description:
						"Working alongside Birmingham schools, professionals and community organisations.",
					iconName: "Handshake",
				},
			],
			outcomesHeading: "Core outcomes",
			outcomes: [
				"Helps families discover appropriate local services faster",
				"Strengthens collaboration between families, schools and professionals",
				"Creates greater community understanding and acceptance of SEND",
			],
		},
		faqsJson: [
			{
				question: "Do you work with local schools and professionals?",
				answer:
					"Yes, we welcome partnerships with schools, professionals, community organisations and volunteers.",
			},
		],
		showInMegamenu: true,
		sortOrder: 6,
	},
	{
		slug: "send-support-staff",
		title: "SEND Support Staff",
		eyebrow: "Trained Support Workers",
		shortDescription:
			"The agency recruits, employs, trains and supplies suitable SEND support workers to provide non-clinical support to children and young people with additional needs. Support may include supervision, companionship, play, learning activities, social development and community participation in family homes, schools, nurseries and community settings.",
		heroHeadline:
			"Dedicated non-clinical SEND support staff across homes, schools and community settings",
		accentPhrase: "SEND support staff",
		iconName: "ShieldCheck",
		activityPillsJson: [
			"Supervision & companionship",
			"Play & learning activities",
			"Social development",
			"Homes, schools & nurseries",
		],
		detailSectionsJson: {
			vacancy: INITIAL_VACANCY,
			eyebrow: "What's Included",
			heading: "Non-clinical support tailored to children and young people with additional needs",
			items: [
				{
					title: "Recruited, Employed & Trained",
					description:
						"We recruit, employ, train and supply suitable SEND support workers committed to safeguarding, dignity and child-centred care.",
					iconName: "ShieldCheck",
				},
				{
					title: "Play, Learning & Companionship",
					description:
						"Support includes supervision, companionship, play, learning activities, social development and community participation.",
					iconName: "Users",
				},
				{
					title: "Flexible Settings",
					description:
						"Available across family homes, schools, nurseries and community settings according to each child's needs.",
					iconName: "Home",
				},
			],
			outcomesHeading: "How SEND Support Staff helps",
			outcomes: [
				"Provides reliable non-clinical support tailored to individual strengths",
				"Supports inclusion in family homes, schools, nurseries and community settings",
				"Promotes social development, safety and joyful community participation",
			],
		},
		faqsJson: [
			{
				question: "Is the SEND Support Staff service clinical or medical?",
				answer:
					"No. Our agency recruits, employs, trains and supplies suitable SEND support workers specifically for non-clinical support including supervision, companionship, play, learning activities, social development and community participation.",
			},
			{
				question: "Where can SEND support workers provide support?",
				answer:
					"Support can take place in family homes, schools, nurseries and community settings.",
			},
		],
		showInMegamenu: true,
		sortOrder: 7,
	},
];

export interface SeedPageDef {
	slug: string;
	title: string;
	pageType: "system" | "legal" | "custom";
	seoTitle: string;
	seoDescription: string;
	sections: {
		sectionKey: string;
		sectionType: PageSectionContent["sectionType"];
		sortOrder: number;
		content: PageSectionContent;
	}[];
}

export const SEED_PAGES: SeedPageDef[] = [
	{
		slug: "home",
		title: "Home",
		pageType: "system",
		seoTitle: "Marvellous Light Family CIC | Brilliant Minds Family Hub",
		seoDescription:
			"Creating spaces where every child is valued, supported and able to thrive. Inclusive SEND, sensory, creative, social and parent support activities.",
		sections: [
			{
				sectionKey: "hero",
				sectionType: "hero_expanding",
				sortOrder: 1,
				content: {
					sectionType: "hero_expanding",
					headline: "Creating spaces where every child is valued, supported and able to thrive",
					accentPhrase: "every child",
					subcopy:
						"Inclusive creative, sensory and wellbeing-focused activities for children, young people and families in Kingstanding, Birmingham.",
					primaryCta: {
						label: "Join Brilliant Minds Hub",
						href: "/programmes/brilliant-minds-family-hub",
					},
					highlightBadge: {
						label: "Weekly Hub • Ages 6–12",
						value: "Thu & Fri",
						caption: "4:00 PM – 6:00 PM at Kingstanding Methodist Church Centre",
					},
					media: {
						url: "/images/hero-family-hub.jpg",
						alt: "Children and support staff enjoying creative activities together at Marvellous Light Family CIC",
						kind: "image",
					},
					trustBarLabel: "Supported by & Working With:",
					trustPartners: [
						{ name: "The National Lottery Community Fund", badgeText: "Supported By" },
						{ name: "Kingstanding Methodist Church Centre", badgeText: "Venue Partner" },
						{ name: "Local Birmingham Schools" },
						{ name: "Community Volunteers" },
						{ name: "SEND Families & Carers" },
					],
				},
			},
			{
				sectionKey: "who-we-support",
				sectionType: "editorial_hover_list",
				sortOrder: 2,
				content: {
					sectionType: "editorial_hover_list",
					eyebrow: "Who We Support",
					rows: [
						{
							indexLabel: "01",
							title: "Children with SEND & Neurodiversity",
							cardTitle: "01 · Inclusive Child Support (No Diagnosis Needed)",
							description:
								"We welcome children and young people experiencing additional barriers to participation—recognising every child's unique strengths without requiring a formal diagnosis.",
							highlights: [
								"Autism, ADHD, Dyslexia & Dyspraxia",
								"Learning, Speech & Communication Needs",
								"Sensory Processing & Social-Emotional Needs",
							],
							footerBadge: "Open to All Backgrounds",
							href: "/services/sensory-activities",
						},
						{
							indexLabel: "02",
							title: "Parents & Carers",
							cardTitle: "02 · Supporting Parents & Carers",
							description:
								"Supporting a child with additional needs can feel isolating. We create welcoming spaces where families connect, share lived experiences and feel supported.",
							highlights: [
								"Meet Other Local Families",
								"Practical Home Strategies & Workshops",
								"Informal Guidance & Signposting",
							],
							footerBadge: "You Are Not Alone",
							href: "/services/parent-workshops-and-support",
						},
						{
							indexLabel: "03",
							title: "Schools, Nurseries & Community",
							cardTitle: "03 · Community Partnerships & SEND Support Staff",
							description:
								"Meaningful community work is stronger together—combining non-clinical SEND support staff with local partnerships across homes, schools and nurseries.",
							highlights: [
								"Trained Non-Clinical SEND Support Workers",
								"Schools, Nurseries & Family Homes",
								"Community Volunteering & Referrals",
							],
							footerBadge: "Working Together",
							href: "/services/send-support-staff",
						},
					],
				},
			},
			{
				sectionKey: "pillars-values",
				sectionType: "pillar_wheel",
				sortOrder: 3,
				content: {
					sectionType: "pillar_wheel",
					heading: "Connect • Create • Learn • Grow • Thrive",
					pillars: [
						{
							title: "Inclusion",
							tag: "Core Value 01",
							description:
								"Every child and family matters. We welcome families regardless of race, ethnicity, religion, sex, disability or background.",
						},
						{
							title: "Dignity",
							tag: "Core Value 02",
							description:
								"We respect every individual and recognise their unique strengths, abilities and potential.",
						},
						{
							title: "Compassion",
							tag: "Core Value 03",
							description:
								"We listen, understand and support children, parents and carers without judgement.",
						},
						{
							title: "Creativity",
							tag: "Core Value 04",
							description:
								"We use creative, sensory and practical activities to help children learn and express themselves.",
						},
						{
							title: "Hope",
							tag: "Core Value 05",
							description:
								"We believe every child has potential and that positive change is possible.",
						},
					],
				},
			},
			{
				sectionKey: "featured-programmes",
				sectionType: "sticky_deck",
				sortOrder: 4,
				content: {
					sectionType: "sticky_deck",
					eyebrow: "Our Community Programmes & Sessions",
					cards: [
						{
							eyebrow: "Flagship Weekly Hub • Ages 6–12",
							title: "Brilliant Minds Family Hub",
							description:
								"Weekly Thursdays & Fridays (4:00 PM – 6:00 PM) at Kingstanding Methodist Church Centre—inclusive sensory, creative and social activities alongside parent connection.",
							href: "/programmes/brilliant-minds-family-hub",
							badgeText: "Now Open",
						},
						{
							eyebrow: "Supported by Trained Workers",
							title: "SEND Support Staff",
							description:
								"Recruiting, employing, training and supplying suitable non-clinical SEND support workers across family homes, schools, nurseries and community settings.",
							href: "/services/send-support-staff",
							badgeText: "Homes & Schools",
						},
						{
							eyebrow: "Workshops & Family Events",
							title: "Community Workshops & Sessions",
							description:
								"Practical workshops for parents and carers, seasonal creative sessions and community gatherings open to all families.",
							href: "/events",
							badgeText: "Register Online",
						},
					],
				},
			},
			{
				sectionKey: "what-we-offer",
				sectionType: "services_track",
				sortOrder: 5,
				content: {
					sectionType: "services_track",
					eyebrow: "What We Offer",
					subtitle:
						"Explore all 7 inclusive services supporting children, young people, parents, schools and local partners.",
					cta: { label: "Explore All Services", href: "/services" },
				},
			},
			{
				sectionKey: "child-centred-approach",
				sectionType: "approach_steps",
				sortOrder: 6,
				content: {
					sectionType: "approach_steps",
					heading: "Our Child-Centred Approach",
					guidingQuote:
						"Who is this child, what do they enjoy, what are they good at, and what support will help them thrive?",
					steps: [
						{
							stepLabel: "Step 1",
							title: "Understand the Whole Child",
							description:
								"Rather than focusing only on what a child finds difficult, we listen closely to their strengths, interests and communication style.",
						},
						{
							stepLabel: "Step 2",
							title: "Create Safe, Strengths-Based Spaces",
							description:
								"We uphold safeguarding, accessibility and risk management while adapting sensory, creative and social activities to individual needs.",
						},
						{
							stepLabel: "Step 3",
							title: "Connect Families & Thrive Together",
							description:
								"Children build confidence and friendships while parents and carers connect with peers, strategies and local services.",
						},
					],
				},
			},
			{
				sectionKey: "community-impact",
				sectionType: "impact_cards",
				sortOrder: 7,
				content: {
					sectionType: "impact_cards",
					headline: "Building a community where every family belongs",
					accentPhrase: "every family",
					cards: [
						{
							quote:
								"Reduced isolation for families—helping parents and carers know they never have to navigate additional needs alone.",
							attribution: "Family Connection Impact",
							tag: "Reduced Isolation",
						},
						{
							quote:
								"Increased confidence among children and parents/carers through strengths-based, judgement-free participation.",
							attribution: "Strengths-Based Growth",
							tag: "Confidence",
						},
						{
							quote:
								"Stronger friendships and social connections nurtured through supported play and creative arts.",
							attribution: "Peer Belonging",
							tag: "Friendships",
						},
						{
							quote:
								"Greater inclusion and acceptance of SEND and neurodiversity across local schools, nurseries and community spaces.",
							attribution: "Community Inclusion",
							tag: "SEND Acceptance",
						},
					],
				},
			},
			{
				sectionKey: "faq",
				sectionType: "faq_split",
				sortOrder: 8,
				content: {
					sectionType: "faq_split",
					heading: "Answers to Popular Questions",
					items: [
						{
							question: "Does my child need a formal SEND diagnosis to attend?",
							answer:
								"No. We recognise that a child does not need a formal diagnosis to benefit from a welcoming, supportive and inclusive environment.",
						},
						{
							question: "When and where does Brilliant Minds Family Hub meet?",
							answer:
								"Weekly on Thursdays and Fridays from 4:00 PM to 6:00 PM at Kingstanding Methodist Church Centre, 371 Kings Rd, Kingstanding, Birmingham B44 0TF (open for children aged 6–12).",
						},
						{
							question: "How do you manage safeguarding and sensory needs?",
							answer:
								"Safety and wellbeing are central to our work. We maintain strict safeguarding, confidentiality and risk management practices, and tailor activities to individual sensory and communication preferences.",
						},
						{
							question: "Is Marvellous Light Family CIC a church group?",
							answer:
								"No. While our name is inspired by 1 Peter 2:9, Marvellous Light Family CIC is an inclusive community organisation—not a church group—welcoming families of all faiths, backgrounds and none.",
						},
						{
							question: "How does your SEND Support Staff service work?",
							answer:
								"We recruit, employ, train and supply suitable SEND support workers providing non-clinical support—including supervision, companionship, play, learning activities, social development and community participation—in family homes, schools, nurseries and community settings.",
						},
					],
				},
			},
			{
				sectionKey: "final-cta",
				sectionType: "cta_banner",
				sortOrder: 9,
				content: {
					sectionType: "cta_banner",
					headline:
						"Together, we can create a community where every child is seen, valued and able to thrive",
					accentPhrase: "seen, valued",
					subtitle:
						"Register for Brilliant Minds Family Hub, book an upcoming workshop, or connect with our team in Kingstanding.",
					primaryCta: {
						label: "Get in Touch",
						href: "/contact",
					},
				},
			},
		],
	},
	{
		slug: "about",
		title: "About Us",
		pageType: "system",
		seoTitle: "About Marvellous Light Family CIC",
		seoDescription:
			"Discover Marvellous Light Family CIC's vision, mission, core values, founder story, safeguarding commitment and Brilliant Minds Family Hub in Kingstanding, Birmingham.",
		sections: [
			{
				sectionKey: "about-hero",
				sectionType: "about_hero",
				sortOrder: 1,
				content: {
					sectionType: "about_hero",
					headline: "Creating spaces where every child is valued and supported",
					accentPhrase: "every child",
					subtitle:
						"Marvellous Light Family CIC is a community-focused organisation established to support children, young people and families through inclusive, creative, sensory and wellbeing-focused activities—building confidence, friendships and a genuine sense of belonging.",
					primaryCta: {
						label: "Explore Brilliant Minds Hub",
						href: "/programmes/brilliant-minds-family-hub",
					},
					imageUrl: "/images/about/hero-community.jpg",
					imageAlt:
						"Children, parents and community coordinators smiling together around an inclusive creative table",
				},
			},
			{
				sectionKey: "about-founder",
				sectionType: "founder_story",
				sortOrder: 2,
				content: {
					sectionType: "founder_story",
					heading: "About the Founder",
					storyBlocks: [
						{
							heading: "Why Marvellous Light Family CIC Began",
							paragraphs: [
								"Marvellous Light Family CIC was born out of a deep desire to create welcoming spaces in Birmingham where children who experience barriers to participation feel genuinely accepted for who they are.",
								"Rather than focusing only on what a child finds difficult, we set out to build joyful, sensory-aware community rooms where parents and carers can exhale, connect with others who understand, and never have to navigate challenges alone.",
							],
						},
						{
							heading: "Child-Centred & Strengths-Based",
							paragraphs: [
								"In every session, we start with a simple question: “Who is this child, what do they enjoy, what are they good at, and what support will help them thrive?”",
								"Supported by The National Lottery Community Fund, our flagship Brilliant Minds Family Hub runs weekly every Thursday and Friday (4:00 PM – 6:00 PM) at Kingstanding Methodist Church Centre as the first step in a long-term commitment to families, local schools and community partners.",
							],
						},
					],
					founderName: "Founder & Director",
					founderRole: "Marvellous Light Family CIC",
					portraitUrl: "/images/about/founder-portrait.jpg",
					portraitAlt: "Monochrome portrait of the Founder of Marvellous Light Family CIC",
					credentialsLabel: "Based in:",
					credentials: ["Kingstanding, B44", "CIC"],
				},
			},
			{
				sectionKey: "about-vision-mission",
				sectionType: "bento_grid",
				sortOrder: 3,
				content: {
					sectionType: "bento_grid",
					eyebrow: "Vision, Mission & Core Values",
					heading: "Built on inclusion, dignity, compassion, creativity and hope",
					accentPhrase: "inclusion, dignity",
					cards: [
						{
							title: "Our Vision",
							badge: "Every Child",
							description:
								"“A community where every child is valued, included and able to thrive.” We believe every child has unique strengths, abilities and potential.",
							bullets: [
								"Environments where children feel accepted for who they are",
								"Practical support to participate, develop and thrive",
							],
						},
						{
							title: "Our Mission",
							badge: "7 Core Outcomes",
							description:
								"Our mission is to provide inclusive community opportunities that actively promote holistic growth across children and families:",
							bullets: [
								"Emotional wellbeing",
								"Confidence and self-esteem",
								"Social connection and friendships",
								"Creativity and self-expression",
								"Communication and participation",
								"Independence and life skills",
								"Positive relationships between children, parents, carers and community",
							],
						},
						{
							title: "Our Five Core Values",
							badge: "Guiding Ethos",
							description:
								"Five foundational values shape every workshop, Hub afternoon and SEND support placement we deliver:",
							bullets: [
								"Inclusion – Every child and family matters.",
								"Dignity – We respect every individual and recognise their unique strengths.",
								"Compassion – We listen, understand and support without judgement.",
								"Creativity – Creative and practical activities help children learn and express themselves.",
								"Hope – Every child has potential and positive change is possible.",
							],
						},
					],
				},
			},
			{
				sectionKey: "about-support-impact",
				sectionType: "bento_grid",
				sortOrder: 4,
				content: {
					sectionType: "bento_grid",
					eyebrow: "Who We Support & Expected Impact",
					heading: "Welcoming families with or without a formal diagnosis",
					accentPhrase: "formal diagnosis",
					cards: [
						{
							title: "Who We Support",
							badge: "No Diagnosis Required",
							description:
								"Supporting children experiencing additional barriers to participation, including SEND and neurodivergent needs—welcoming families regardless of race, ethnicity, religion, sex, disability or background.",
							bullets: [
								"Autism / autistic needs & ADHD",
								"Dyslexia, dyspraxia & learning disabilities or learning needs",
								"Speech, language and communication needs",
								"Sensory processing differences",
								"Social and emotional support needs",
							],
						},
						{
							title: "Supporting Parents & Carers",
							badge: "8 Family Goals",
							description:
								"Supporting a child with additional needs can feel isolating. We create practical, warm pathways for parents and carers to:",
							bullets: [
								"Meet other families and build supportive relationships",
								"Share experiences and feel connected to a supportive community",
								"Access practical information and learn strategies that help at home",
								"Attend relevant workshops and receive trusted signposting",
							],
						},
						{
							title: "Our Community Impact",
							badge: "Birmingham Focus",
							description:
								"Through Brilliant Minds Family Hub and growing school and community partnerships, our work contributes towards:",
							bullets: [
								"Reduced isolation for families",
								"Increased confidence among children, parents and carers",
								"Stronger friendships and social connections",
								"Greater inclusion and improved participation opportunities",
								"Greater community understanding and acceptance of SEND and neurodiversity",
							],
						},
					],
				},
			},
			{
				sectionKey: "about-team",
				sectionType: "team_grid",
				sortOrder: 5,
				content: {
					sectionType: "team_grid",
					eyebrow: "Our Team & Support Workers",
					heading: "People, not just a programme",
					subtitle:
						"Caring coordinators, trained non-clinical SEND support staff and local volunteers working alongside Birmingham families across our Hub, homes, schools and nurseries.",
					members: [
						{
							name: "SEND Support Lead",
							role: "Homes, Schools & Nurseries",
							bio: "Coordinates recruited and trained non-clinical SEND support workers across family homes and educational settings.",
						},
						{
							name: "Sensory & Play Coordinator",
							role: "Brilliant Minds Family Hub",
							bio: "Designs tactile, sensory-friendly play stations and calm regulation corners tailored to each child.",
						},
						{
							name: "Family Engagement Lead",
							role: "Parent Workshops & Signposting",
							bio: "Welcomes parents and carers with coffee, peer circles, practical home strategies and local service pathways.",
						},
						{
							name: "Community Partnerships",
							role: "Schools & Volunteers",
							bio: "Builds collaborative relationships across Kingstanding, local schools, community venues and volunteers.",
						},
					],
				},
			},
			{
				sectionKey: "about-safeguarding",
				sectionType: "safeguarding_block",
				sortOrder: 6,
				content: {
					sectionType: "safeguarding_block",
					eyebrow: "Safety First",
					heading: "Safeguarding, Safety & Inclusion",
					summary:
						"The safety and wellbeing of children and families are central to our work. We are committed to appropriate safeguarding, health and safety, confidentiality, risk management and inclusive practice.",
					commitments: [
						"Activities adapted to individual sensory, communication and access needs",
						"Active listening to parents and carers with responsive follow-up",
						"Rigorous safeguarding, confidentiality and risk assessments across all settings",
					],
					policyHref: "/safeguarding",
				},
			},
			{
				sectionKey: "about-faith",
				sectionType: "faith_foundation",
				sortOrder: 7,
				content: {
					sectionType: "faith_foundation",
					eyebrow: "Our Foundation",
					heading: "Our Faith-Informed Inspiration",
					scriptureReference:
						"1 Peter 2:9 — “...called out of darkness into his marvellous light.”",
					body: "Our faith is part of the inspiration behind the organisation and our desire to bring hope, compassion and positive change into families' lives.",
					inclusivityNote:
						"Marvellous Light Family CIC is a community organisation, not a church group. We welcome people from all backgrounds, beliefs and faiths, including people who have no religious belief.",
				},
			},
			{
				sectionKey: "about-partners",
				sectionType: "partners_strip",
				sortOrder: 8,
				content: {
					sectionType: "partners_strip",
					heading: "Supported By & Working With Our Community",
					description:
						"Brilliant Minds Family Hub meets weekly every Thursday and Friday (4:00 PM – 6:00 PM) at Kingstanding Methodist Church Centre (371 Kings Rd, Birmingham B44 0TF)—only the beginning of our long-term vision to grow carefully by listening to what local families need.",
					partners: [
						{ name: "The National Lottery Community Fund", role: "Principal Project Funder" },
						{
							name: "Kingstanding Methodist Church",
							role: "Launch Venue Partner (371 Kings Road, B44 0TF)",
						},
						{
							name: "Schools, Professionals & Volunteers",
							role: "Shared Knowledge & Community Partnerships",
						},
					],
				},
			},
			{
				sectionKey: "about-invitation",
				sectionType: "cta_banner",
				sortOrder: 9,
				content: {
					sectionType: "cta_banner",
					headline:
						"Together, we can create a community where every child is seen, valued and given the opportunity to thrive",
					accentPhrase: "seen, valued",
					subtitle:
						"Whether through volunteering, school partnership, attending sessions or sharing our work with another family, join us on this journey.",
					primaryCta: {
						label: "Join Our Journey",
						href: "/contact",
					},
				},
			},
		],
	},
	{
		slug: "services",
		title: "Services",
		pageType: "system",
		seoTitle: "Our Inclusive Services",
		seoDescription:
			"Explore sensory activities, creative arts, life skills, social play, parent workshops, signposting and SEND support staff.",
		sections: [
			{
				sectionKey: "services-intro",
				sectionType: "rich_text_block",
				sortOrder: 1,
				content: {
					sectionType: "rich_text_block",
					eyebrow: "What We Provide",
					heading: "Inclusive services built around every child's strengths",
					accentPhrase: "every child's strengths",
					sanitizedHtml:
						"<p>From weekly creative and sensory sessions at Brilliant Minds Family Hub to trained non-clinical SEND support staff across family homes, schools and nurseries, every service welcomes children with or without a formal diagnosis.</p>",
				},
			},
		],
	},
	{
		slug: "blog",
		title: "Blog & Community Stories",
		pageType: "system",
		seoTitle: "Blog & SEND Guides",
		seoDescription:
			"Stories, sensory activity guides, parent tips and community updates from Marvellous Light Family CIC.",
		sections: [
			{
				sectionKey: "blog-intro",
				sectionType: "rich_text_block",
				sortOrder: 1,
				content: {
					sectionType: "rich_text_block",
					eyebrow: "Resources",
					heading: "Stories, guides & practical strategies for families",
					accentPhrase: "for families",
					sanitizedHtml:
						"<p>Helpful articles written for parents, carers, educators and community partners supporting neurodivergent and SEND children.</p>",
				},
			},
		],
	},
	{
		slug: "events",
		title: "Events & Workshops",
		pageType: "system",
		seoTitle: "Upcoming Events & Parent Workshops",
		seoDescription:
			"Browse upcoming workshops, inclusive family sessions and community events with instant online registration.",
		sections: [
			{
				sectionKey: "events-intro",
				sectionType: "rich_text_block",
				sortOrder: 1,
				content: {
					sectionType: "rich_text_block",
					eyebrow: "Resources",
					heading: "Upcoming workshops & inclusive family events",
					accentPhrase: "inclusive family events",
					sanitizedHtml:
						"<p>Reserve your family's place online—every event lists sensory accessibility details upfront so you know exactly what to expect before arriving.</p>",
				},
			},
		],
	},
	{
		slug: "programmes",
		title: "Programmes & Family Hubs",
		pageType: "system",
		seoTitle: "Community Programmes & Brilliant Minds Family Hub",
		seoDescription:
			"Explore our ongoing community programmes including Brilliant Minds Family Hub running Thursdays and Fridays in Kingstanding.",
		sections: [
			{
				sectionKey: "programmes-intro",
				sectionType: "rich_text_block",
				sortOrder: 1,
				content: {
					sectionType: "rich_text_block",
					eyebrow: "Resources",
					heading: "Ongoing hubs & community programmes",
					accentPhrase: "community programmes",
					sanitizedHtml:
						"<p>Join our regular weekly hubs and structured programmes designed for children aged 6–12 and their parents or carers.</p>",
				},
			},
		],
	},
	{
		slug: "contact",
		title: "Contact Us",
		pageType: "system",
		seoTitle: "Contact & Get Involved",
		seoDescription:
			"Get in touch with Marvellous Light Family CIC for family enquiries, volunteering, school partnerships or SEND support staff.",
		sections: [
			{
				sectionKey: "contact-hero",
				sectionType: "contact_split",
				sortOrder: 1,
				content: {
					sectionType: "contact_split",
					badgeText: "Families • Volunteers • Schools • Partners",
					headline: "Let's build a community where every child can thrive",
					accentPhrase: "every child",
					intro:
						"Whether you are a parent or carer looking to join a session, a school or nursery exploring SEND support staff, or a volunteer hoping to get involved, we would love to hear from you.",
					invitationQuote:
						"Together, we can create a community where every child is seen, valued, supported and given the opportunity to thrive.",
				},
			},
		],
	},
	{
		slug: "safeguarding",
		title: "Safeguarding Policy",
		pageType: "legal",
		seoTitle: "Safeguarding, Safety & Inclusion Policy",
		seoDescription:
			"Read Marvellous Light Family CIC's commitment to safeguarding children, young people and families.",
		sections: [
			{
				sectionKey: "safeguarding-content",
				sectionType: "rich_text_block",
				sortOrder: 1,
				content: {
					sectionType: "rich_text_block",
					eyebrow: "Safeguarding & Wellbeing",
					heading: "Safeguarding, Safety & Inclusion Commitment",
					accentPhrase: "Safeguarding",
					sanitizedHtml:
						"<p>The safety and wellbeing of children and families are central to our work at Marvellous Light Family CIC. We are committed to robust safeguarding, health and safety, confidentiality, risk management and inclusive practice across every session and support setting.</p><h3>Our Core Commitments</h3><ul><li>Appropriate safeguarding training and recruitment checks for all staff and volunteers.</li><li>Individualised accessibility and sensory risk assessments tailored to each child.</li><li>Listening attentively to parents and carers and responding promptly to any concern.</li></ul><p>To raise a safeguarding question or request our full policy document, please call <strong>07574 321897</strong> or email <strong>marvellouslightfamilycic@gmail.com</strong>.</p>",
				},
			},
		],
	},
	{
		slug: "privacy",
		title: "Privacy Notice",
		pageType: "legal",
		seoTitle: "Privacy Notice (UK GDPR)",
		seoDescription:
			"How Marvellous Light Family CIC collects, protects and uses parent, carer and family registration information under UK GDPR.",
		sections: [
			{
				sectionKey: "privacy-content",
				sectionType: "rich_text_block",
				sortOrder: 1,
				content: {
					sectionType: "rich_text_block",
					eyebrow: "UK GDPR & Data Protection",
					heading: "Privacy Notice",
					accentPhrase: "Privacy Notice",
					sanitizedHtml:
						"<p>Marvellous Light Family CIC respects your family's privacy and handles all personal and safeguarding information in accordance with UK GDPR and the Data Protection Act 2018.</p><h3>What We Collect</h3><p>When you register for Brilliant Minds Family Hub, book an event, or submit a contact enquiry, we collect only the contact details and optional sensory/accessibility support notes needed to keep your child safe and welcome.</p><h3>How We Protect Your Data</h3><p>Registration and support notes are stored securely, accessible only to authorised Marvellous Light Family CIC staff, and are never sold or shared for marketing. You may request access to, correction of, or deletion of your family's records at any time by emailing <strong>marvellouslightfamilycic@gmail.com</strong>.</p>",
				},
			},
		],
	},
	{
		slug: "terms",
		title: "Terms of Use",
		pageType: "legal",
		seoTitle: "Website Terms of Use",
		seoDescription:
			"Terms of use for the Marvellous Light Family CIC website and event/programme booking forms.",
		sections: [
			{
				sectionKey: "terms-content",
				sectionType: "rich_text_block",
				sortOrder: 1,
				content: {
					sectionType: "rich_text_block",
					eyebrow: "Terms",
					heading: "Website Terms of Use",
					accentPhrase: "Terms",
					sanitizedHtml:
						"<p>Welcome to the Marvellous Light Family CIC website. By accessing our pages or submitting an event/programme registration, you agree to provide accurate contact information so our team can safeguard participants and communicate session updates.</p>",
				},
			},
		],
	},
];

export interface SeedFormFieldDef {
	fieldKey: string;
	label: string;
	fieldType:
		| "text"
		| "email"
		| "tel"
		| "number"
		| "textarea"
		| "select"
		| "radio"
		| "checkbox"
		| "date";
	placeholder?: string;
	helperText?: string;
	optionsJson?: string[];
	validationJson?: FieldValidationRules;
	isRequired: boolean;
	isCoreContactField?: boolean;
	sortOrder: number;
}

export const SEED_PROGRAMME: {
	slug: string;
	title: string;
	eyebrow: string;
	tagline: string;
	ageRange: string;
	scheduleText: string;
	venueText: string;
	summary: string;
	sanitizedHtml: string;
	sensoryAccessNotes: string;
	highlightsJson: ProgrammeHighlight[];
	galleryJson: GalleryMediaItem[];
	isFeatured: boolean;
	registrationEnabled: boolean;
	capacity: number;
	waitlistEnabled: boolean;
	confirmationMessage: string;
	confirmationEmailNote: string;
	sortOrder: number;
	formFields: SeedFormFieldDef[];
} = {
	slug: "brilliant-minds-family-hub",
	title: "Brilliant Minds Family Hub",
	eyebrow: "Our Flagship Weekly Hub",
	tagline: "Every Child. Seen. Valued. Thriving.",
	ageRange: "Open for children aged 6–12",
	scheduleText: "Weekly • Thursdays & Fridays, 4:00 PM – 6:00 PM",
	venueText: "Kingstanding Methodist Church Centre, 371 Kings Rd, Kingstanding, Birmingham B44 0TF",
	summary:
		"A welcoming weekly community hub offering inclusive sensory, creative, life-skills and social play activities for children aged 6–12 alongside peer support for parents and carers.",
	sanitizedHtml:
		"<p><strong>Brilliant Minds Family Hub</strong> is our flagship community project supported by The National Lottery Community Fund. Every Thursday and Friday from 4:00 PM to 6:00 PM, children aged 6–12 enjoy sensory stations, creative arts and crafts, practical life skills and supported social play, while parents and carers connect with other families and access practical guidance.</p><p>No formal diagnosis is required to attend.</p>",
	sensoryAccessNotes:
		"Quiet regulation corner available throughout every session, visual schedules on arrival, ear defenders available on request, and step-free access at Kingstanding Methodist Church Centre.",
	highlightsJson: [
		{ label: "Schedule", value: "Thursdays & Fridays, 4:00 PM – 6:00 PM" },
		{ label: "Ages", value: "Children aged 6–12" },
		{ label: "Diagnosis", value: "No formal diagnosis required" },
		{ label: "Funder", value: "The National Lottery Community Fund" },
	],
	galleryJson: [],
	isFeatured: true,
	registrationEnabled: true,
	capacity: 30,
	waitlistEnabled: true,
	confirmationMessage:
		"Thank you for registering for Brilliant Minds Family Hub! Our team has emailed your confirmation and looks forward to welcoming your family.",
	confirmationEmailNote:
		"Please arrive 5–10 minutes early on your first visit so we can introduce your child gently to the space.",
	sortOrder: 1,
	formFields: [
		{
			fieldKey: "child_first_name",
			label: "Child's First Name",
			fieldType: "text",
			placeholder: "e.g. Oliver",
			isRequired: true,
			sortOrder: 1,
		},
		{
			fieldKey: "child_age",
			label: "Child's Age (6–12)",
			fieldType: "number",
			placeholder: "8",
			validationJson: { min: 6, max: 12 },
			isRequired: true,
			sortOrder: 2,
		},
		{
			fieldKey: "preferred_day",
			label: "Preferred Weekly Session",
			fieldType: "select",
			optionsJson: ["Thursday (4:00 PM – 6:00 PM)", "Friday (4:00 PM – 6:00 PM)", "Either Day"],
			isRequired: true,
			sortOrder: 3,
		},
		{
			fieldKey: "sensory_support_notes",
			label: "Interests, Strengths & Sensory / Access Notes",
			fieldType: "textarea",
			placeholder:
				"Share what your child enjoys and any sensory, communication or dietary support that helps them thrive.",
			helperText: "Optional — shared confidentially with our Hub support team.",
			isRequired: false,
			sortOrder: 4,
		},
	],
};

export interface SeedEventDef {
	slug: string;
	title: string;
	eventType: "workshop" | "family_session" | "community" | "training";
	summary: string;
	sanitizedHtml: string;
	sensoryAccessNotes: string;
	startAt: Date;
	endAt: Date;
	venueName: string;
	venueAddress: string;
	isFeatured: boolean;
	registrationEnabled: boolean;
	capacity: number;
	waitlistEnabled: boolean;
	confirmationMessage: string;
	confirmationEmailNote: string;
	serviceSlug: string;
	formFields: SeedFormFieldDef[];
}

export const SEED_EVENTS: SeedEventDef[] = [
	{
		slug: "inclusive-sensory-creative-session",
		title: "Inclusive Sensory & Creative Family Session",
		eventType: "family_session",
		summary:
			"A relaxed multi-sensory art and guided play afternoon for children aged 6–12 and their parents or carers in Kingstanding.",
		sanitizedHtml:
			"<p>Join our team at Kingstanding Methodist Church Centre for a calm, joyful afternoon featuring tactile sensory stations, open-ended arts and crafts, and refreshments for parents and carers.</p>",
		sensoryAccessNotes:
			"Soft lighting, dedicated quiet corner, flexible participation—children do not need a formal diagnosis.",
		startAt: new Date("2026-12-11T16:00:00Z"),
		endAt: new Date("2026-12-11T18:00:00Z"),
		venueName: "Kingstanding Methodist Church Centre",
		venueAddress: "371 Kings Rd, Kingstanding, Birmingham B44 0TF",
		isFeatured: true,
		registrationEnabled: true,
		capacity: 25,
		waitlistEnabled: true,
		confirmationMessage:
			"Your place is reserved! Check your email for session details and a calendar invite.",
		confirmationEmailNote:
			"Let us know anytime if your child would like a visual welcome guide sent in advance.",
		serviceSlug: "sensory-activities",
		formFields: [
			{
				fieldKey: "child_age_group",
				label: "Child's Age",
				fieldType: "number",
				placeholder: "9",
				validationJson: { min: 4, max: 16 },
				isRequired: true,
				sortOrder: 1,
			},
			{
				fieldKey: "sensory_preferences",
				label: "Sensory or Communication Preferences",
				fieldType: "textarea",
				placeholder: "e.g. prefers quiet zones, loves tactile play, non-speaking AAC user",
				isRequired: false,
				sortOrder: 2,
			},
		],
	},
	{
		slug: "parent-carer-support-workshop",
		title: "Parent & Carer Practical Strategies Workshop",
		eventType: "workshop",
		summary:
			"A warm, peer-led workshop sharing everyday sensory regulation tools, local signposting and community connection for parents and carers.",
		sanitizedHtml:
			"<p>Connect with fellow parents and carers over tea and practical conversation. We will share visual routines, sensory regulation ideas for home, and local Birmingham SEND signposting pathways.</p>",
		sensoryAccessNotes:
			"Informal seating, printed takeaway guides included, and step-free ground-floor access.",
		startAt: new Date("2026-12-18T16:00:00Z"),
		endAt: new Date("2026-12-18T17:30:00Z"),
		venueName: "Kingstanding Methodist Church Centre",
		venueAddress: "371 Kings Rd, Kingstanding, Birmingham B44 0TF",
		isFeatured: false,
		registrationEnabled: true,
		capacity: 20,
		waitlistEnabled: true,
		confirmationMessage: "We look forward to welcoming you to our Parent & Carer Workshop!",
		confirmationEmailNote: "Hot drinks and printed strategy packs are provided free of charge.",
		serviceSlug: "parent-workshops-and-support",
		formFields: [
			{
				fieldKey: "topics_of_interest",
				label: "Which topics interest you most?",
				fieldType: "select",
				optionsJson: [
					"Sensory support at home",
					"School communication & EHCP signposting",
					"Building social confidence",
					"All topics",
				],
				isRequired: true,
				sortOrder: 1,
			},
		],
	},
];

export const SEED_BLOG_CATEGORIES = [
	{ slug: "send-inclusion", name: "SEND & Neurodiversity", accentColor: "#13a5b8", sortOrder: 1 },
	{ slug: "parent-support", name: "Parent & Carer Support", accentColor: "#77498a", sortOrder: 2 },
	{ slug: "hub-updates", name: "Hub Updates", accentColor: "#e65376", sortOrder: 3 },
];

export const SEED_BLOG_POST = {
	slug: "welcome-to-marvellous-light-family-cic",
	title: "Welcome to Marvellous Light Family CIC & Brilliant Minds Family Hub",
	excerpt:
		"Discover why we created Brilliant Minds Family Hub in Kingstanding, how our strengths-based approach works, and how families, schools and volunteers can get involved.",
	sanitizedHtml:
		"<p>At Marvellous Light Family CIC, we believe every child has unique strengths, abilities and potential. Brilliant Minds Family Hub is our welcoming weekly space in Kingstanding where children aged 6–12 can build friendships, express themselves creatively and feel a genuine sense of belonging—with no formal diagnosis required.</p><h3>Our Guiding Question</h3><p>Instead of focusing only on what a child finds difficult, we ask: <em>“Who is this child, what do they enjoy, what are they good at, and what support will help them thrive?”</em></p><p>With generous support from The National Lottery Community Fund, our doors are open every Thursday and Friday from 4:00 PM to 6:00 PM.</p>",
	categorySlug: "hub-updates",
	authorName: "Marvellous Light Team",
	authorRole: "Community Hub Coordinators",
	readingMinutes: 3,
	isFeatured: true,
	publishedAt: new Date("2026-10-01T09:00:00Z"),
};
