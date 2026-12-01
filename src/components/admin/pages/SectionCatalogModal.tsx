"use client";

import { Plus, X } from "lucide-react";
import {
	SECTION_CATALOG,
	type SectionCatalogItem,
	type SectionCategory,
} from "@/lib/admin/section-catalog";

const CATEGORIES: SectionCategory[] = [
	"Home Experience",
	"Story & Editorial",
	"Conversion & Utility",
];

export function SectionCatalogModal({
	open,
	onClose,
	onPick,
}: {
	open: boolean;
	onClose: () => void;
	onPick: (item: SectionCatalogItem) => void;
}) {
	if (!open) {
		return null;
	}

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
			role="dialog"
			aria-modal="true"
			aria-labelledby="add-section-catalog-title"
		>
			<div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl">
				<div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
					<div>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Section Catalog
						</p>
						<h2 id="add-section-catalog-title" className="text-xl font-normal text-ink">
							Add Section to Page
						</h2>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close section catalog"
						className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-smoke text-ink-muted hover:text-ink"
					>
						<X className="size-4" aria-hidden="true" />
					</button>
				</div>

				<div className="space-y-6 overflow-y-auto p-6">
					{CATEGORIES.map((category) => {
						const items = SECTION_CATALOG.filter((entry) => entry.category === category);
						return (
							<div key={category} className="space-y-3">
								<h3 className="text-xs font-semibold tracking-widest text-brand-plum uppercase">
									{category}
								</h3>
								<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
									{items.map((item) => (
										<button
											key={item.sectionType}
											type="button"
											onClick={() => {
												onPick(item);
												onClose();
											}}
											className="group flex flex-col justify-between rounded-[16px] border border-ink/10 bg-smoke/50 p-4 text-left transition-colors hover:border-brand-teal hover:bg-brand-ice-soft/60"
										>
											<div>
												<div className="flex items-center justify-between gap-2">
													<span className="font-semibold text-ink group-hover:text-brand-teal">
														{item.label}
													</span>
													<Plus
														className="size-4 shrink-0 text-ink-muted group-hover:text-brand-teal"
														aria-hidden="true"
													/>
												</div>
												<p className="mt-1 text-xs leading-relaxed text-ink-muted">
													{item.description}
												</p>
											</div>
											<span className="mt-3 inline-block font-mono text-[11px] text-ink-muted/80">
												{item.sectionType}
											</span>
										</button>
									))}
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
