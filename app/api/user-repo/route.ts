import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { repositories } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const {
      repoId,
      userId,
      name,
      full_name,
      private_,
      html_url,
      description,
      updated_at,
      owner,
      language,
      default_branch,
    } = await req.json();

    if (!repoId || !name || !full_name) {
      return NextResponse.json(
        { error: "Missing required fields: repoId, name, full_name" },
        { status: 400 }
      );
    }

    const result = await db
      .insert(repositories)
      .values({
        repoId,
        userId,
        name,
        full_name,
        private_: private_ ? 1 : 0,
        htmlurl: html_url,
        description: description ?? "",
        updated_at: updated_at ? new Date(updated_at) : new Date(),
        owner: typeof owner === "string" ? owner : owner?.login ?? "",
        language: language ?? null,
        default_branch: default_branch ?? null,
      })
      .returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("POST /api/user-repo failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save repository" },
      { status: 500 }
    );
  }
}


export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');

  if (!userId || isNaN(Number(userId))) {
    return NextResponse.json({ error: "Missing or invalid userId" }, { status: 400 });
  }

  try {
    const result = await db
      .select()
      .from(repositories)
      .where(eq(repositories.userId, Number(userId)));

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/user-repo failed:", error);
    return NextResponse.json({ error: "Failed to fetch repos" }, { status: 500 });
  }
}