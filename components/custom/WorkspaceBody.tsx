"use client";

import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { UserDetailContext } from "@/context/UserDetailContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card"; 
import EmptyWorkspace from "./EmptyWorkspace";
import axios from "axios";
import RepoDialog from "./RepoDialog";
import { useRouter } from "next/navigation";
import UserRepoList from "./UserRepoList";

export type UserRepo = {
  id: number;
  name: string;
  repoId: number;
  full_name: string;
  private_: boolean;
  html_url: string;
  description: string;
  userId: number;
  language: string;
  updated_at: string;
  default_branch: string;
  owner: string;
  targetdomain?: string;
  globalInstruction?: string;
};

function WorkspaceBody() {

  const { userDetail } = useContext(UserDetailContext);
  const [token, setToken] = useState('');
  const router = useRouter();
  const [userRepoList, setUserRepoList] = useState<UserRepo[]>([]);

  const onAddRepo = async () => {
    window.location.href = '/api/github';
  }

  useEffect(() => {
    GetGithubUserToken();
  }, [])

  useEffect(() => {
    userDetail?.id && GetUserAddedRepoList();
  }, [userDetail])

  const GetGithubUserToken = async () => {
    try {
      const result = await axios.get('/api/github/token');
      console.log("Token fetched successfully:", result.data);
      setToken(result.data.token);
    } catch (error) {
      console.log("No token found. User must authenticate first.");
    }
  }

  const GetUserAddedRepoList = async () => {
    try {
      const result = await axios.get("/api/user-repo?userId=" + userDetail?.id);
      console.log("Repo list fetched successfully:", result.data);
      console.log("Is array?", Array.isArray(result.data), "Length:", result.data?.length);
      setUserRepoList(result.data);
    } catch (error) {
      console.log("No repo list found. User must authenticate first.");
    }
}

  return (
    <div className="p-6 max-w-6xl mx-auto">      
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Workspace</h2>
        <div className="text-sm font-medium bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
          ⚡ Remaining Credits: {userDetail?.credits}
        </div>
      </div>

      <div className="grid gap-6">

        {/* GitHub Integration Card */}
        <Card className="flex flex-col sm:flex-row justify-between items-center p-6">
          <div className="flex items-center gap-4 mb-4 sm:mb-0">
            <Image 
              src="/github.png" 
              alt="github" 
              height={40} 
              width={40} 
              className="w-auto h-auto"
            />
            <h2 className="font-semibold text-lg">
              Connect Github & Add Repository
            </h2>
          </div>

          <div>
            {!token ? <Button onClick={onAddRepo}>Setup</Button>
              : <RepoDialog onRepoAdded={() => GetUserAddedRepoList()} />}
          </div>

        </Card>

        <Card className="mt-10">
          <CardContent>
            {userRepoList.length === 0
              ? <EmptyWorkspace />
              : <UserRepoList repoList={userRepoList} onReload={() => GetUserAddedRepoList()} />}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

export default WorkspaceBody;