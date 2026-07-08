import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Image from "next/image";
import { ListChecks, CheckCircle2, XCircle, Clock } from "lucide-react";

type StatusCardProps = {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  bgColor: string;
};

function StatusCard({ title, value, icon, bgColor }: StatusCardProps) {
  return (
    <div className="border rounded-xl p-4 flex items-center justify-between bg-white">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="text-2xl font-semibold mt-1">{value}</h3>
      </div>
      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${bgColor}`}>
        {icon}
      </div>
    </div>
  );
}

type UserRepoListProps = {
  repoList: any[]; // raw API rows use snake_case keys
};

function UserRepoList({ repoList }: UserRepoListProps) {
  return (
    <div className="mt-10">
      <h2 className="my-3">REPOSITORIES</h2>
      <Accordion type="single" collapsible>
        {repoList.map((repo, index) => {
          const totalTests = 0;
          const passedTests = 0;
          const failedTests = 0;
          const pendingTests = 0;

          return (
            <AccordionItem value={`repo-${index}`} key={repo.id}>
              <AccordionTrigger>
                <div className="flex items-center gap-5">
                  <Image src={'/github.png'} alt='github' width={30} height={30} />
                  <div className="flex flex-col items-start gap-1">
                    <h2>{repo.full_name}</h2>
                    <p className="text-sm text-gray-500">
                      {repo.default_branch ?? 'main'} · {repo.language ?? 'Unknown'} · {repo.owner}
                    </p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="pt-4 space-y-5">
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
                      title="Pending"
                      value={pendingTests}
                      icon={<Clock className="h-5 w-5 text-yellow-600" />}
                      bgColor="bg-yellow-50"
                    />
                  </div>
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