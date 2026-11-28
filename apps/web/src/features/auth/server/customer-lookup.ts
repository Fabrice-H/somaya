import { eq, sql } from "drizzle-orm";
import { customers, db } from "@/shared/lib/db";
import { resolveIdentifier } from "../schemas";

type Customer = typeof customers.$inferSelect;

export type CustomerLookup = { kind: "found"; customer: Customer } | { kind: "none" } | { kind: "ambiguous" };

export async function findCustomerByIdentifier(identifier: string): Promise<CustomerLookup> {
  const resolved = resolveIdentifier(identifier);
  if (!resolved) return { kind: "none" };

  if ("phone" in resolved) {
    const customer = await db.query.customers.findFirst({ where: eq(customers.phone, resolved.phone) });
    return customer ? { kind: "found", customer } : { kind: "none" };
  }

  const rows = await db
    .select()
    .from(customers)
    .where(sql`lower(${customers.email}) = ${resolved.email}`)
    .limit(5);
  const accounts = rows.filter((row) => row.passwordHash);
  if (accounts.length > 1) return { kind: "ambiguous" };
  const customer = accounts[0] ?? rows[0];
  return customer ? { kind: "found", customer } : { kind: "none" };
}

export async function isEmailTaken(email: string, exceptCustomerId?: string): Promise<boolean> {
  const rows = await db
    .select({ id: customers.id })
    .from(customers)
    .where(sql`lower(${customers.email}) = ${email.toLowerCase()}`)
    .limit(5);
  return rows.some((row) => row.id !== exceptCustomerId);
}
