export interface LoadMoreBarProps {
	visibleCount: number;
	totalCount: number;
	itemLabel: string;
	onLoadMore: () => void;
}

/** Roveia-matched Load More pagination bar showing visible count progress and pill trigger. */
export function LoadMoreBar({ visibleCount, totalCount, itemLabel, onLoadMore }: LoadMoreBarProps) {
	if (visibleCount >= totalCount) {
		return null;
	}

	return (
		<div className="flex flex-col items-center gap-3 pt-4 text-center">
			<p className="text-xs text-ink/55 sm:text-sm">
				Showing {visibleCount} of {totalCount} {itemLabel}
			</p>
			<button
				type="button"
				onClick={onLoadMore}
				className="inline-flex items-center justify-center rounded-full border border-ink/15 bg-white px-7 py-3 text-sm font-medium text-brand-navy shadow-2xs transition-colors duration-200 hover:bg-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
			>
				Load More
			</button>
		</div>
	);
}
