import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { repositories } from "@/db/schema";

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
        htmlurl: html_url, // schema's JS key is "htmlurl", not "html_url"
        description: description ?? "",
        updated_at: updated_at ? new Date(updated_at) : new Date(),
        owner: typeof owner === "string" ? owner : owner?.login ?? "",
      })
      .returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("POST /api/repositories failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save repository" },
      { status: 500 }
    );
  }
}