import { neon, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzlePool } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

const BUILD_PLACEHOLDER_URL =
	"postgresql://placeholder:placeholder@localhost:5432/placeholder?sslmode=require";

/** Returns true when a real runtime `DATABASE_URL` is configured (not empty or build placeholder). */
export function hasLiveDatabaseUrl(): boolean {
	const url = process.env.DATABASE_URL?.trim();
	return Boolean(url && url !== BUILD_PLACEHOLDER_URL);
}

/**
 * Resolves the Neon PostgreSQL connection string.
 * Allows static Next.js build / unit-test evaluation without requiring a live DB socket,
 * while strictly requiring a real `DATABASE_URL` at runtime.
 */
export function getConnectionUrl(): string {
	const url = process.env.DATABASE_URL;
	if (url && url.trim().length > 0) {
		return url;
	}

	if (process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV === "test") {
		return BUILD_PLACEHOLDER_URL;
	}

	throw new Error("DATABASE_URL is required to connect to Neon PostgreSQL.");
}

const sql = neon(getConnectionUrl());

/** Stateless HTTP Drizzle client for App Router Server Components and read queries. */
export const db = drizzleHttp(sql, { schema });

export type Database = typeof db;

let cachedPool: Pool | undefined;
let cachedPoolDb: ReturnType<typeof drizzlePool<typeof schema>> | undefined;

/**
 * Returns a pooled WebSocket Drizzle client supporting `dbTx.transaction(...)`
 * for atomic seat capacity locking and multi-step mutations.
 */
export function getPoolDb() {
	if (!cachedPool) {
		cachedPool = new Pool({ connectionString: getConnectionUrl() });
	}
	if (!cachedPoolDb) {
		cachedPoolDb = drizzlePool(cachedPool, { schema });
	}
	return cachedPoolDb;
}
