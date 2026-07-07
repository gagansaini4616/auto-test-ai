import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
    const user = await currentUser();

    if (!user || !user.primaryEmailAddress?.emailAddress) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email = user.primaryEmailAddress.emailAddress;
    const name = user.fullName ?? "New User";

    try {
        // Fast path: user already exists
        const [existingUser] = await db.select().from(users).where(eq(users.email, email));
        if (existingUser) {
            return NextResponse.json({ user: existingUser });
        }

        // Atomic upsert — safe even if this route gets called twice at once
        // (e.g. React Strict Mode firing the effect twice in dev)
        const [user_] = await db
            .insert(users)
            .values({ email, name })
            .onConflictDoUpdate({
                target: users.email,
                set: { name },
            })
            .returning();

        return NextResponse.json({ user: user_ });
    } catch (e) {
        console.error("POST /api/users failed:", e);
        return NextResponse.json(
            { error: e instanceof Error ? e.message : "Failed to process user" },
            { status: 500 }
        );
    }
}