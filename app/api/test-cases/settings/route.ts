import { db } from "@/db";
import { TestCasesTable } from "@/db/schema";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const { title, description, targetRoute, expectedResult, testCaseId } = await req.json();

    if (!testCaseId) {
      return NextResponse.json({ error: "testCaseId is required" }, { status: 400 });
    }

    const result = await db
      .update(TestCasesTable)
      .set({
        title,
        description,
        targetRoute,
        expectedResult,
        browserbaseScript: null, 
        status: "generated",
      })
      .where(eq(TestCasesTable.id, testCaseId))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Test case not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("POST /api/test-cases/settings failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update test case" },
      { status: 500 }
    );
  }
}