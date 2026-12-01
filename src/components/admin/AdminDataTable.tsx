"use client";

import { flexRender } from "@tanstack/react-table";
import {
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	type LegacyColumnDef,
	useLegacyTable,
} from "@tanstack/react-table/legacy";
import { ArrowUpDown, Download, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { buildCsvString, downloadCsvFile } from "@/lib/admin/csv";
import { cn } from "@/lib/utils";

export interface AdminDataTableColumn<TData> {
	id: string;
	header: string;
	accessor: (row: TData) => string | number | boolean | null | undefined;
	renderCell?: (row: TData) => React.ReactNode;
	enableSorting?: boolean;
}

export interface AdminDataTableProps<TData extends { id: string }> {
	title: string;
	rows: TData[];
	columns: AdminDataTableColumn<TData>[];
	searchPlaceholder?: string;
	statusFilterOptions?: string[];
	getRowStatus?: (row: TData) => string;
	csvFilename?: string;
}

interface InnerGridProps<TData extends { id: string }> extends AdminDataTableProps<TData> {
	globalFilter: string;
	onGlobalFilterChange: (value: string) => void;
	statusFilter: string;
	onStatusFilterChange: (value: string) => void;
}

function AdminDataTableGrid<TData extends { id: string }>({
	title,
	rows,
	columns,
	searchPlaceholder = "Search records...",
	statusFilterOptions,
	getRowStatus,
	csvFilename = "marvellous-light-export.csv",
	globalFilter,
	onGlobalFilterChange,
	statusFilter,
	onStatusFilterChange,
}: InnerGridProps<TData>) {
	const [showColumnMenu, setShowColumnMenu] = useState(false);

	const filteredRows =
		statusFilter === "all" || !getRowStatus
			? rows
			: rows.filter((row) => getRowStatus(row) === statusFilter);

	const columnDefs: LegacyColumnDef<TData>[] = [
		{
			id: "_select",
			header: ({ table }) => (
				<input
					type="checkbox"
					aria-label="Select all visible rows"
					checked={table.getIsAllPageRowsSelected()}
					onChange={table.getToggleAllPageRowsSelectedHandler()}
					className="size-4 rounded border-ink/25 accent-brand-teal"
				/>
			),
			cell: ({ row }) => (
				<input
					type="checkbox"
					aria-label={`Select row ${row.id}`}
					checked={row.getIsSelected()}
					onChange={row.getToggleSelectedHandler()}
					className="size-4 rounded border-ink/25 accent-brand-teal"
				/>
			),
			enableSorting: false,
			enableHiding: false,
		},
		...columns.map(
			(col): LegacyColumnDef<TData> => ({
				id: col.id,
				accessorFn: (row) => col.accessor(row) ?? "",
				header: col.header,
				enableSorting: col.enableSorting ?? true,
				cell: ({ row }) =>
					col.renderCell ? col.renderCell(row.original) : String(col.accessor(row.original) ?? ""),
			}),
		),
	];

	const table = useLegacyTable({
		data: filteredRows,
		columns: columnDefs,
		getRowId: (row) => row.id,
		state: {
			globalFilter,
		},
		onGlobalFilterChange,
		enableRowSelection: true,
		getCoreRowModel: getCoreRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		initialState: {
			pagination: { pageIndex: 0, pageSize: 10 },
		},
	});

	function handleExportCsv() {
		const visibleCols = columns.filter((col) => table.getColumn(col.id)?.getIsVisible() !== false);
		const headers = visibleCols.map((col) => col.header);
		const selectedRows = table.getSelectedRowModel().rows;
		const sourceRows = selectedRows.length > 0 ? selectedRows : table.getFilteredRowModel().rows;
		const matrix = sourceRows.map((r) => visibleCols.map((col) => col.accessor(r.original)));
		const csv = buildCsvString(headers, matrix);
		downloadCsvFile(csvFilename, csv);
	}

	return (
		<div className="space-y-4 rounded-[24px] bg-white p-5 shadow-2xs sm:p-7">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h2 className="text-lg font-medium text-ink">{title}</h2>
					<p className="text-xs text-ink-muted">
						{table.getFilteredRowModel().rows.length} matching record(s)
					</p>
				</div>

				<div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
					<div className="relative w-full sm:w-auto">
						<Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink/40" />
						<input
							type="search"
							value={globalFilter}
							onChange={(e) => onGlobalFilterChange(e.target.value)}
							placeholder={searchPlaceholder}
							className="h-9 w-full rounded-full border border-ink/15 bg-smoke/50 pr-3 pl-9 text-xs text-ink focus:border-brand-teal focus:bg-white focus:outline-none sm:w-64"
						/>
					</div>

					{statusFilterOptions && getRowStatus ? (
						<select
							value={statusFilter}
							onChange={(e) => onStatusFilterChange(e.target.value)}
							aria-label="Filter by status"
							className="h-9 rounded-full border border-ink/15 bg-white px-3 text-xs text-ink"
						>
							<option value="all">All Statuses</option>
							{statusFilterOptions.map((opt) => (
								<option key={opt} value={opt}>
									{opt}
								</option>
							))}
						</select>
					) : null}

					<div className="relative">
						<button
							type="button"
							onClick={() => setShowColumnMenu((prev) => !prev)}
							className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 text-xs font-medium text-ink hover:bg-smoke"
						>
							<SlidersHorizontal className="size-3.5" aria-hidden="true" />
							<span>Columns</span>
						</button>

						{showColumnMenu ? (
							<div className="absolute right-0 z-20 mt-2 w-48 rounded-[16px] border border-ink/10 bg-white p-3 shadow-lg">
								{table
									.getAllLeafColumns()
									.filter((col) => col.getCanHide())
									.map((col) => (
										<label
											key={col.id}
											className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-smoke"
										>
											<input
												type="checkbox"
												checked={col.getIsVisible()}
												onChange={col.getToggleVisibilityHandler()}
												className="accent-brand-teal"
											/>
											<span className="truncate">
												{typeof col.columnDef.header === "string" ? col.columnDef.header : col.id}
											</span>
										</label>
									))}
							</div>
						) : null}
					</div>

					<button
						type="button"
						onClick={handleExportCsv}
						className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-teal px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-teal-dark"
					>
						<Download className="size-3.5" aria-hidden="true" />
						<span>Export CSV</span>
					</button>
				</div>
			</div>

			<div className="overflow-x-auto">
				<table className="w-full border-collapse text-left text-xs sm:text-sm">
					<thead>
						{table.getHeaderGroups().map((headerGroup) => (
							<tr key={headerGroup.id} className="border-b border-ink/10 text-xs text-ink/55">
								{headerGroup.headers.map((header) => {
									const canSort = header.column.getCanSort();
									return (
										<th key={header.id} className="px-3 py-3 font-medium">
											{header.isPlaceholder ? null : canSort ? (
												<button
													type="button"
													onClick={header.column.getToggleSortingHandler()}
													className="inline-flex items-center gap-1 hover:text-ink"
												>
													<span>
														{flexRender(header.column.columnDef.header, header.getContext())}
													</span>
													<ArrowUpDown className="size-3 opacity-60" aria-hidden="true" />
												</button>
											) : (
												flexRender(header.column.columnDef.header, header.getContext())
											)}
										</th>
									);
								})}
							</tr>
						))}
					</thead>
					<tbody className="divide-y divide-ink/8">
						{table.getRowModel().rows.length === 0 ? (
							<tr>
								<td colSpan={columnDefs.length} className="px-3 py-10 text-center text-ink-muted">
									No records match your current filter.
								</td>
							</tr>
						) : (
							table.getRowModel().rows.map((row) => (
								<tr
									key={row.id}
									className={cn("hover:bg-smoke/45", row.getIsSelected() && "bg-brand-ice-soft")}
								>
									{row.getVisibleCells().map((cell) => (
										<td key={cell.id} className="px-3 py-3.5 text-ink">
											{flexRender(cell.column.columnDef.cell, cell.getContext())}
										</td>
									))}
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/8 pt-4 text-xs text-ink-muted">
				<span>
					Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
				</span>
				<div className="flex items-center gap-2">
					<button
						type="button"
						disabled={!table.getCanPreviousPage()}
						onClick={() => table.previousPage()}
						className="rounded-full border border-ink/15 px-3 py-1.5 font-medium text-ink disabled:opacity-40"
					>
						Previous
					</button>
					<button
						type="button"
						disabled={!table.getCanNextPage()}
						onClick={() => table.nextPage()}
						className="rounded-full border border-ink/15 px-3 py-1.5 font-medium text-ink disabled:opacity-40"
					>
						Next
					</button>
				</div>
			</div>
		</div>
	);
}

/**
 * Reusable TanStack Table data grid for Admin resources with search, status filtering,
 * row selection checkboxes, column visibility toggle, sorting, pagination, and RFC-4180 CSV export.
 * Keys the inner grid on row payload digest so add/update/delete/revoke mutations reflect immediately.
 */
export function AdminDataTable<TData extends { id: string }>(props: AdminDataTableProps<TData>) {
	const [globalFilter, setGlobalFilter] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");

	const dataKey = useMemo(() => JSON.stringify(props.rows), [props.rows]);

	return (
		<AdminDataTableGrid
			key={dataKey}
			{...props}
			globalFilter={globalFilter}
			onGlobalFilterChange={setGlobalFilter}
			statusFilter={statusFilter}
			onStatusFilterChange={setStatusFilter}
		/>
	);
}
