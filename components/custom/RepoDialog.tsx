"use client";
import React, { useContext, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DialogClose } from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import axios from "axios";
// ✅ FIX 3: Fixed the import path to match your other Shadcn components
import { Input } from "@/components/ui/input"; 
import { UserDetailContext } from "@/context/UserDetailContext";

type Repo = {
  id: number;
  name: string;
  full_name: string;
  private_: boolean;
  html_url: string;
  description: string;
  language: string;
  updated_at: string;
  default_branch: string;
  owner: {
    login: string;
    avatar_url: string;
  };
};

function RepoDialog() {
  const [open, setOpen] = useState(false);
  const [repoList, setrepoList] = useState<Repo[]>([]);
  const [selectedRepo, setselectedRepo] = useState<Repo | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);

  // ✅ FIX 1: Safely extract context so it doesn't crash if undefined
  const context = useContext(UserDetailContext);
  const userDetail = context?.userDetail; 

  useEffect(() => {
    GetRepoList();
  }, []);

  const GetRepoList = async () => {
    try {
      const result = await axios.get("/api/github/repos");
      const data = result.data;
      const repos = Array.isArray(data) ? data : data?.repos;
      setrepoList(Array.isArray(repos) ? repos : []);
    } catch (error: any) {
      console.log("API Error Details:", error.response?.data || error.message);
      setrepoList([]);
    }
  };

  // ✅ FIX 2: Added optional chaining (?) so it won't crash on undefined names
  const filteredRepos = (repoList ?? []).filter((repo) =>
    repo?.name?.toLowerCase().includes(searchQuery?.toLowerCase() || "")
  );

  const SaveRepoToDB = async () => {
    if (!selectedRepo) return;

    if (!userDetail?.id) {
      console.error("No logged-in user id available yet");
      return;
    }

    setSaving(true);
    try {
      const result = await axios.post("/api/repositories", {
        repoId: selectedRepo.id,
        userId: userDetail.id,
        name: selectedRepo.name,
        full_name: selectedRepo.full_name,
        private_: selectedRepo.private_,
        html_url: selectedRepo.html_url,
        description: selectedRepo.description,
        updated_at: selectedRepo.updated_at,
        owner: selectedRepo.owner,
      });
      console.log("Repo saved:", result.data);
      setOpen(false); 
    } catch (error: any) {
      console.log("Failed to save repo:", error.response?.data || error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Connect</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a Repository</DialogTitle>
          <DialogDescription>
            Search & Select a repository from your GitHub account to connect.
          </DialogDescription>
        </DialogHeader>
        <div>
          <Input
            placeholder="Search Repos by name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <ul className="max-h-60 overflow-y-auto border rounded-xl mt-4">
            {filteredRepos.map((repo) => (
              <li
                key={repo.id}
                onClick={() => setselectedRepo(repo)}
                className={`p-4 border-b hover:bg-gray-100 cursor-pointer transition-all ${
                  selectedRepo?.id === repo.id ? "bg-gray-100 border-l-4 border-l-black" : ""
                }`}
              >
                <div className="font-medium">{repo.full_name}</div>
                <div className="text-xs text-gray-500">
                  {repo.private_ ? "Private" : "Public"}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>

          <Button type="submit" disabled={!selectedRepo || saving} onClick={SaveRepoToDB}>
            {saving ? "Adding..." : "Add"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </div>
  );
}

export default RepoDialog;