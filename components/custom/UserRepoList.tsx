"use client";

import React, { useContext, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { UserRepo } from "./WorkspaceBody";
import Image from "next/image";
import axios from "axios";
import {
  ListChecks,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Sparkles,
  Loader2Icon,
  Globe2Icon,
  Link2Icon,
  Settings2,
} from "lucide-react";
import { UserDetailContext } from "@/context/UserDetailContext";
import TestCaseList from "./TestCaseList";
import RepoSettings from "./RepoSettings";

type StatusCardProps = {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  bgColor: string;
};

export type TestCase = {
  id: number;
  title: string;
  description: string;
  type: string;
  priority: string;
  repoId: number;
  targetFiles: string[];
  expectedResult: string;
  repoName: string;
  repoOwner: string;
  targetRoute: string;
  status: string;
};

function StatusCard({ title, value, icon, bgColor }: StatusCardProps) {
  return (
    <div className="border rounded-xl p-4 flex items-center justify-between bg-white">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="text-2xl font-semibold mt-1">{value}</h3>
      </div>
      <div
        className={`h-10 w-10 rounded-full flex items-center justify-center ${bgColor}`}
      >
        {icon}
      </div>
    </div>
  );
}

type props = {
  repoList: UserRepo[];
  onReload: () => void;
};

function UserRepoList({ repoList, onReload }: props) {
  const { userDetail } = useContext(UserDetailContext);
  const [generatingId, setGeneratingId] = useState<number | null>(null);
  const [loading, setloading] = useState(false);
  const [testCases, settestCases] = useState<TestCase[]>([]);
  const [activeRepoId, setActiveRepoId] = useState<number | null>(null);

  const GetTestCases = async (repoId: number) => {
    setloading(true);
    settestCases([]);
    try {
      const result = await axios.get(`/api/test-cases?repoId=${repoId}`);
      console.log("Test cases fetched successfully:", result.data);
      settestCases(result.data);
    } catch (error) {
      console.error("Failed to fetch test cases:", error);
    } finally {
      setloading(false);
    }
  };

  const onGenerateTestCases = async (repo: any) => {
    if (!userDetail?.id) return;

    setGeneratingId(repo.id);
    try {
      const tokenResult = await axios.get("/api/github/token");
      const githubToken = tokenResult.data?.token;

      if (!githubToken) {
        console.log("No GitHub token available");
        return;
      }

      const result = await axios.post("/api/generate-test-cases", {
        userId: userDetail.id,
        repoId: repo.repoId,
        owner: repo.owner,
        repo: repo.name,
        branch: repo.default_branch || "main",
        githubToken,
      });

      console.log("Test cases generated:", result.data);
      await GetTestCases(repo.repoId);
    } catch (error: any) {
      console.log(
        "Failed to generate test cases:",
        error.response?.data || error.message,
      );
    } finally {
      setGeneratingId(null);
    }
  };

  const onAccordionChange = (value: string) => {
    if (!value) {
      setActiveRepoId(null);
      settestCases([]);
      return;
    }
    const repoId = Number(value);
    setActiveRepoId(repoId);
    GetTestCases(repoId);
  };

  return (
    <div className="mt-10">
      <h2 className="my-3">REPOSITORIES</h2>
      <Accordion
        type="single"
        collapsible
        onValueChange={onAccordionChange}
        className="space-y-3"
      >
        {repoList.map((repo, index) => {
          const isActive = activeRepoId === repo.repoId;
          const relevantTestCases = isActive ? testCases : [];

          const totalTests = relevantTestCases.length;
          const passedTests = relevantTestCases.filter(
            (t) => t.status === "passed",
          ).length;
          const failedTests = relevantTestCases.filter(
            (t) => t.status === "failed",
          ).length;
          const passRate =
            totalTests === 0 ? 0 : Math.round((passedTests / totalTests) * 100);

          return (
            <AccordionItem
              value={repo.repoId.toString()}
              key={repo.id}
              className="border px-5 rounded-lg mb-3"
            >
              <AccordionTrigger>
                <div className="flex items-center gap-5">
                  <Image
                    src={"/github.png"}
                    alt="github"
                    width={30}
                    height={30}
                  />
                  <div className="flex flex-col items-start gap-1">
                    <h2>{repo.full_name}</h2>
                    <p className="text-sm text-gray-500">
                      {repo.default_branch ?? "main"} ·{" "}
                      {repo.language ?? "Unknown"} · {repo.owner}
                    </p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="pt-4 space-y-5">
                  <div className="bg-gray-50 p-3 border rounded-xl flex justify-between items-center">
                    <div className="flex items-center gap-3 ">
                      <Link2Icon/>
                      <h2 className="font-medium text-gray-700">
                        Target Domain:
                      </h2>
                      <h2 className="bg-white p-1 px-2 border rounded-md text-sm">{repo?.targetdomain ?? "Not set"}</h2>
                       <RepoSettings repo={repo} onReload={onReload}/>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatusCard
                      title="Total Tests"
                      value={totalTests}
                      icon={<ListChecks className="h-5 w-5 text-blue-600" />}
                      bgColor="bg-blue-50"
                    />
                    <StatusCard
                      title="Passed"
                      value={passedTests}
                      icon={<CheckCircle2 className="h-5 w-5 text-green-600" />}
                      bgColor="bg-green-50"
                    />
                    <StatusCard
                      title="Failed"
                      value={failedTests}
                      icon={<XCircle className="h-5 w-5 text-red-600" />}
                      bgColor="bg-red-50"
                    />
                    <StatusCard
                      title="Pass Rate"
                      value={`${passRate}%`}
                      icon={<TrendingUp className="h-5 w-5 text-purple-600" />}
                      bgColor="bg-purple-50"
                    />
                  </div>

                  {loading && isActive ? (
                    <h2 className="flex items-center gap-2">
                      <Loader2Icon className="animate-spin h-4 w-4" /> Please
                      Wait...
                    </h2>
                  ) : relevantTestCases.length > 0 ? (
                    <TestCaseList
                      testCases={relevantTestCases}
                      onReload={(repoId: number) => GetTestCases(repoId)}
                      baseUrl={repo.targetdomain}
                    />
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border rounded-xl p-4 bg-gray-50">
                      <div>
                        <h3 className="font-medium">Generate AI Test Cases</h3>
                        <p className="text-sm text-gray-500 mt-1">
                          Analyze this repository and generate automated test
                          cases using AI.
                        </p>
                      </div>

                      <Button
                        className="gap-2"
                        disabled={generatingId === repo.id}
                        onClick={() => onGenerateTestCases(repo)}
                      >
                        <Sparkles className="h-4 w-4" />
                        {generatingId === repo.id
                          ? "Generating..."
                          : "Generate Test Cases"}
                      </Button>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}

export default UserRepoList;