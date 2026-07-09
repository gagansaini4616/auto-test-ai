import { db } from "@/db";
import { eq } from "drizzle-orm";
import { TestCasesTable } from "@/db/schema";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const searchparams = new URL(req.url).searchParams;
    const repoId = searchparams.get('repoId');

    if (!repoId || isNaN(Number(repoId))) {
        return NextResponse.json({ error: "Missing or invalid repoId" }, { status: 400 });
    }

    try {
        const result = await db
            .select()
            .from(TestCasesTable)
            .where(eq(TestCasesTable.repoId, Number(repoId)));

        return NextResponse.json(result);
    } catch (error) {
        console.error("GET /api/test-cases failed:", error);
        return NextResponse.json({ error: "Failed to fetch test cases" }, { status: 500 });
    }
}