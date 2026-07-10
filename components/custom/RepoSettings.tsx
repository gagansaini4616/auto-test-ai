import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Settings2, Loader2Icon } from "lucide-react";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { UserRepo } from "./WorkspaceBody";
import axios from "axios";

type Props = {
  repo: UserRepo;
  onReload?: () => void;
};

function RepoSettings({ repo, onReload }: Props) {
  const [repoSettings, setRepoSettings] = useState({
    targetdomain: repo?.targetdomain || '',
    globalInstruction: repo?.globalInstruction || '',
  });
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);

  const handleChange = (field: keyof typeof repoSettings, value: string) => {
    setRepoSettings((prev) => ({ ...prev, [field]: value }));
  };

  const saveConfig = async () => {
    console.log("repo object:", repo);
    console.log("Saving config for repo.id:", repo.id);
    setSaving(true);
    try {
      const result = await axios.post("/api/user-repo/settings", {
        repoId: repo.id,
        targetdomain: repoSettings.targetdomain,
        globalInstruction: repoSettings.globalInstruction,
      });
      console.log("Repo settings saved:", result.data);
      onReload?.();
      setOpen(false);
    } catch (error: any) {
      console.log("Failed to save repo settings:", error.response?.data || error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>
            <Settings2 className="h-4 w-4 mr-3" /> Project config
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings2 className="h-4 w-4 mr-3 mb-2" />
              Project/Repo Settings
            </DialogTitle>
            <DialogDescription>
              Configure project-level defaults used during script generation and execution
            </DialogDescription>
          </DialogHeader>
          <div>
            <div>
              <label className="text-gray-500">APP URL/DEFAULT WEBSITE</label>
              <Input
                value={repoSettings.targetdomain}
                onChange={(e) => handleChange('targetdomain', e.target.value)}
                placeholder="App url/Domain"
                className="mt-1"
              />
              <p className="text-sm text-gray-500 mt-1">
                The targeted address where automated headless browsers will connect and run test cases
              </p>
            </div>
            <div className="mt-4">
              <label className="text-gray-500">GLOBAL INSTRUCTIONS</label>
              <Textarea
                value={repoSettings.globalInstruction}
                onChange={(e) => handleChange('globalInstruction', e.target.value)}
                placeholder="e.g. login credentials, cookies, setup/teardown steps"
                className="mt-1"
              />
              <p className="text-sm text-gray-500 mt-1">
                Include any authentication credentials, cookies, setup or teardown instructions.
              </p>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant={'outline'}>Cancel</Button>
            </DialogClose>
            <Button onClick={saveConfig} disabled={saving}>
              {saving ? <Loader2Icon className="h-4 w-4 animate-spin mr-2" /> : null}
              {saving ? "Saving..." : "Save Config"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default RepoSettings;