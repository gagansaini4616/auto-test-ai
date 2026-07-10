import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { eq } from "drizzle-orm";
import { repositories } from "@/db/schema";

export async function POST(req: NextRequest) {
  try {
    const { repoId, targetdomain, globalInstruction } = await req.json();

    if (!repoId) {
      return NextResponse.json({ error: "repoId is required" }, { status: 400 });
    }

    const result = await db
      .update(repositories)
      .set({
        targetdomain,
        globalInstruction,
      })
      .where(eq(repositories.repoId, repoId))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Repository not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("POST /api/repositories/settings failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update repository settings" },
      { status: 500 }
    );
  }
}