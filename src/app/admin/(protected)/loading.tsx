const KPI_SKELETON_IDS = ["kpi-1", "kpi-2", "kpi-3", "kpi-4"] as const;
const ROW_SKELETON_IDS = ["row-1", "row-2", "row-3", "row-4"] as const;

export default function AdminProtectedLoading() {
	return (
		<div className="mx-auto max-w-[1320px] space-y-6 animate-pulse">
			{/* Header skeleton */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-2">
					<div className="h-3 w-28 rounded-full bg-black/10" />
					<div className="h-8 w-56 rounded-xl bg-black/10" />
				</div>
				<div className="h-9 w-36 rounded-full bg-black/10" />
			</div>

			{/* 4-column KPI card skeletons */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{KPI_SKELETON_IDS.map((id) => (
					<div key={id} className="rounded-[24px] bg-white p-6 shadow-2xs">
						<div className="flex items-center justify-between">
							<div className="h-3.5 w-24 rounded-full bg-black/10" />
							<div className="h-9 w-9 rounded-2xl bg-black/10" />
						</div>
						<div className="mt-5 h-9 w-20 rounded-xl bg-black/10" />
						<div className="mt-3 h-3 w-32 rounded-full bg-black/5" />
					</div>
				))}
			</div>

			{/* 12-col lower activity panel skeletons */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
				<div className="rounded-[24px] bg-white p-6 shadow-2xs lg:col-span-7">
					<div className="h-5 w-44 rounded-lg bg-black/10" />
					<div className="mt-5 space-y-3">
						{ROW_SKELETON_IDS.map((id) => (
							<div key={`reg-${id}`} className="h-14 rounded-2xl bg-black/[0.04]" />
						))}
					</div>
				</div>
				<div className="rounded-[24px] bg-white p-6 shadow-2xs lg:col-span-5">
					<div className="h-5 w-36 rounded-lg bg-black/10" />
					<div className="mt-5 space-y-3">
						{ROW_SKELETON_IDS.map((id) => (
							<div key={`log-${id}`} className="h-14 rounded-2xl bg-black/[0.04]" />
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
