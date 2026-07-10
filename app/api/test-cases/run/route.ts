import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { db } from "@/db";
import { TestCasesTable, repositories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { Browserbase } from "@browserbasehq/sdk";
import { chromium } from "playwright-core";
import { getValidGithubToken } from "@/lib/github-token";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

const bb = new Browserbase({
  apiKey: process.env.BROWSERBASE_API_KEY!,
});

async function readGithubFile({
  owner,
  repo,
  path,
  branch,
  githubToken,
}: {
  owner: string;
  repo: string;
  path: string;
  branch: string;
  githubToken: string;
}) {
  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${branch}`,
    {
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
      },
    }
  );

  if (!res.ok) {
    return null;
  }

  const data = await res.json();

  if (!data.content) {
    return null;
  }

  const decodedContent = Buffer.from(data.content, "base64").toString("utf-8");

  return {
    path,
    content: decodedContent.slice(0, 5000),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { testCaseId, baseUrl, mode = "generate", customPrompt = "" } = body;

    if (!testCaseId || !baseUrl) {
      return NextResponse.json(
        { error: "testCaseId and baseUrl are required" },
        { status: 400 }
      );
    }

    // 1. Fetch test case from DB
    const [testCase] = await db
      .select()
      .from(TestCasesTable)
      .where(eq(TestCasesTable.id, testCaseId));

    if (!testCase) {
      return NextResponse.json({ error: "Test case not found" }, { status: 404 });
    }

    // Fetch repository settings for global instructions
    let repoRecord = null;
    if (testCase.repoId) {
      const [r] = await db
        .select()
        .from(repositories)
        .where(eq(repositories.repoId, testCase.repoId));
      repoRecord = r;
    }
    if (!repoRecord) {
      const [r] = await db
        .select()
        .from(repositories)
        .where(eq(repositories.full_name, `${testCase.repoOwner}/${testCase.repoName}`));
      repoRecord = r;
    }

    let scriptText = testCase.browserbaseScript;
    const forceRegenerate = mode === "generate" || !scriptText;

    // 2. Generate script using Gemini if forced, or if no script is cached
    if (forceRegenerate) {
      const cookiesStore = await cookies();
      const githubToken = await getValidGithubToken();

      if (!githubToken) {
        return NextResponse.json(
          { error: "GitHub authentication token is missing or expired" },
          { status: 401 }
        );
      }

      // Fetch target files context
      const targetFiles = testCase.targetFiles || [];
      let repoContext = "";

      if (targetFiles.length > 0) {
        const fileContents = await Promise.all(
          targetFiles.map((path) =>
            readGithubFile({
              owner: testCase.repoOwner,
              repo: testCase.repoName,
              branch: testCase.branch || "main",
              path,
              githubToken,
            })
          )
        );

        const validFiles = fileContents.filter(Boolean);
        repoContext = validFiles
          .map(
            (file: any) => `
File Path: ${file.path}
File Content:
${file.content}
`
          )
          .join("\n\n------------------\n\n");
      }

      // Build global instructions and runtime prompts
      const globalIns = repoRecord?.globalInstruction
        ? `\n[GLOBAL PROJECT INSTRUCTIONS] (Follow strictly):\n${repoRecord.globalInstruction}\n`
        : "";

      const tempIns = customPrompt
        ? `\n[ADDITIONAL RUNTIME INSTRUCTIONS] (Follow strictly):\n${customPrompt}\n`
        : "";

      // Prompt Gemini for Playwright code string
      const prompt = `
You are an expert QA automation engineer.
Your task is to write a Playwright Node.js script body that executes a test case on an application running at URL: "${baseUrl}".
Test Case Details:
Title: ${testCase.title}
Description: ${testCase.description}
Target Route: ${testCase.targetRoute || "/"}
Expected Result: ${testCase.expectedResult}
${globalIns}
${tempIns}
Source File Context for Reference (Read this to extract exact tags, component names, input fields, and class names):
${repoContext || "No source file context available for this test case."}

Write only the JavaScript code that executes within an async function context.
The following variables are pre-injected into your runtime environment:
'page': The Playwright Page object.
'console': The custom console object to output log messages.
IMPORTANT:
Do NOT assume Node.js 'assert' is available.
Do NOT import assert or any other module.
At the top of the generated script, always define this assert helper:
function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

Rules for your code:
Do NOT import playwright, browserbase, assert, or any other modules.
Navigate to the target route using: \`await page.goto(\`\${baseUrl}\${testCase.targetRoute || ""}\`, { waitUntil: 'load', timeout: 15000 })\` followed by a short settle wait: \`await page.waitForTimeout(1000)\`.
Carefully analyze the Source File Context provided to find the EXACT forms, inputs, placeholders, buttons, and elements. Look for input names, placeholder texts, or labels (e.g. \`page.getByPlaceholder('Enter your name')\` or \`page.locator('input[name="email"]')\`).
Button texts (e.g. \`page.getByRole('button', { name: /submit/i })\` or \`page.locator('button:has-text("Submit")')\`).
Apply extreme selector resilience.
If a specific selector or locator might fail, use flexible text-matching variations. ALWAYS wait for an element to be visible before interacting with it: \`await page.waitForSelector('selector-or-text', { state: 'visible', timeout: 4000 }).catch(() => {})\`.
Scroll elements into view before interaction to prevent out-of-bounds clicks: \`locator.scrollIntoViewIfNeeded().catch(() => {})\`.
If standard click fails or throws a timeout, try forcing it or using DOM-based dispatch click as a safe backup: \`await locator.click({ force: true, timeout: 2000 }).catch(async () => { await locator.evaluate(node => node.click()).catch(() => {}) })\`.
Introduce generous settling times: Add \`await page.waitForTimeout(1000)\` after major actions (clicks, inputs, typing, form submissions) to allow React, Next.js, or server state updates to propagate and elements to render.
Use lenient, substring-based assertions.
Do NOT use strict case-sensitive equality matches on text contents.
Instead, search for presence or substring content in a relaxed, case-insensitive way. E.g.:
\`const bodyText = await page.evaluate(body => body.innerText)\`;
\`assert(bodyText.toLowerCase().includes('${testCase.expectedResult?.toLowerCase().replace(/'/g, "\\'")}'), 'Expected result state not matched')\`;
Or assert visibility of key success elements instead of exact string matching: use \`console.log()\` to make debugging a breeze for the user.
Print descriptive logs at each step using \`console.log()\` to make debugging a breeze for the user.
Return ONLY the raw JavaScript executable code.
DO NOT wrap the code in markdown code blocks like \`\`\`javascript or \`\`\`.
DO NOT include any explanation.
Just return the executable code.
`;

      let response;
      try {
        response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
        });
      } catch (error: any) {
        console.error("Gemini API endpoint error:", error);
        return NextResponse.json(
          {
            success: false,
            error: error.message || "An unexpected error occurred",
          },
          { status: 500 }
        );
      }

      let generatedCode = response.text || "";
      // Clean up any stray markdown wrappers just in case
      generatedCode = generatedCode.replace(/^```javascript\s*/i, "");
      generatedCode = generatedCode.replace(/^```js\s*/i, "");
      generatedCode = generatedCode.replace(/```$/, "");
      generatedCode = generatedCode.trim();

      if (!generatedCode) {
        return NextResponse.json(
          { error: "Gemini failed to generate an automation script" },
          { status: 500 }
        );
      }

      scriptText = generatedCode;

      // Save the generated script immediately to database
      await db
        .update(TestCasesTable)
        .set({
          browserbaseScript: scriptText,
          status: "running",
        })
        .where(eq(TestCasesTable.id, testCase.id));
    } else {
      // 3. Mark database status as running
      await db
        .update(TestCasesTable)
        .set({ status: "running" })
        .where(eq(TestCasesTable.id, testCase.id));
    }

    const logs: string[] = [];
    const customConsole = {
      log: (...args: any[]) =>
        logs.push(args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")),
      error: (...args: any[]) =>
        logs.push("[ERROR] " + args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")),
      warn: (...args: any[]) =>
        logs.push("[WARN] " + args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")),
    };

    let session: any = null;
    let browser: any = null;

    try {
      // 4. Create Browserbase Session
      session = await bb.sessions.create({
        projectId: process.env.BROWSERBASE_PROJECT_ID!,
      });

      logs.push(`[SYSTEM] Browserbase session created successfully with ID: ${session.id}`);

      // 5. Connect Playwright to Session
      const connectUrl = session.connectUrl;
      browser = await chromium.connectOverCDP(connectUrl);
      const context = browser.contexts()[0];
      const page = context.pages()[0];

      // 6. Listen to Browser Console Events
      page.on("console", (msg: any) => {
        logs.push(`[BROWSER] [${msg.type().toUpperCase()}] ${msg.text()}`);
      });

      logs.push(`[SYSTEM] Connected to Browserbase cloud browser, executing script...`);

      // 7. Compile and run script
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      const runFn = new AsyncFunction("page", "assert", "console", scriptText);

      const assertHelper = (condition: boolean, message?: string) => {
        if (!condition) {
          throw new Error(message || "Assertion failed");
        }
      };

      await runFn(page, assertHelper, customConsole);

      logs.push(`[SYSTEM] Script execution completed successfully without errors.`);

      await page.close().catch(() => {});
      await browser.close().catch(() => {});

      await db
        .update(TestCasesTable)
        .set({
          status: "passed",
          browserbaseScript: scriptText,
          logs: logs,
          sessionId: session.id,
          sessionUrl: `https://www.browserbase.com/sessions/${session.id}`,
        })
        .where(eq(TestCasesTable.id, testCase.id));

      return NextResponse.json({
        success: true,
        status: "passed",
        sessionId: session.id,
        sessionUrl: `https://www.browserbase.com/sessions/${session.id}`,
        logs,
        browserbaseScript: scriptText,
      });
    } catch (execError: any) {
      console.error("Script execution error:", execError);
      logs.push(`[SYSTEM ERROR] Script execution failed: ${execError.message || String(execError)}`);

      if (browser) {
        await browser.close().catch(() => {});
      }

      await db
        .update(TestCasesTable)
        .set({
          status: "failed",
          browserbaseScript: scriptText,
          logs: logs,
          sessionId: session?.id || null,
          sessionUrl: session ? `https://www.browserbase.com/sessions/${session.id}` : null,
        })
        .where(eq(TestCasesTable.id, testCase.id));

      return NextResponse.json({
        success: false,
        status: "failed",
        error: execError.message || String(execError),
        sessionId: session?.id,
        sessionUrl: session ? `https://www.browserbase.com/sessions/${session.id}` : null,
        logs,
        browserbaseScript: scriptText,
      });
    }
  } catch (error: any) {
    console.error("Run test case error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to run test case",
      },
      { status: 500 }
    );
  }
}