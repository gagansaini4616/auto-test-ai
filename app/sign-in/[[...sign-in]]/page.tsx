import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="min-h-screen flex">
      {/* Left side — branding */}
      <div className="hidden lg:flex w-1/2 bg-zinc-950 text-white flex-col justify-between p-12">
        <div className="flex items-center gap-4">
          <img src="/logo.svg" alt="logo" className="h-12 w-12" />
          <span className="text-3xl font-extrabold tracking-tight">
            AutoTest-AI
          </span>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-bold leading-tight">
            AI-powered test cases,
            <br />
            generated from your code.
          </h1>
          <p className="text-zinc-400 max-w-md">
            Connect your GitHub repos and let AutoTest-AI analyze your codebase
            to generate, run, and track automated test cases — no manual QA
            scripting required.
          </p>
        </div>

        <p className="text-sm text-zinc-500">
          © {new Date().getFullYear()} AutoTest-AI. All rights reserved.
        </p>
      </div>

      {/* Right side — Clerk auth */}
      <div
        className="w-full lg:w-1/2 flex items-center justify-center p-6"
        style={{ backgroundColor: "#09090b" }}
      >
        <SignIn />
      </div>
    </main>
  );
}
