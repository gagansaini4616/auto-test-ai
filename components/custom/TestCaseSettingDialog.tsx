import React, { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { SettingsIcon, Loader2Icon } from "lucide-react";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import { TestCase } from "./UserRepoList";
import axios from "axios";

type Props = {
  testCase?: TestCase;
  onReload: (repoId: number) => any;
};

function TestCaseSettingDialog({ testCase, onReload }: Props) {
  const [formTestCase, setFormTestCase] = useState({
    title: testCase?.title || "",
    description: testCase?.description || "",
    targetRoute: testCase?.targetRoute || "",
    expectedResult: testCase?.expectedResult || "",
  });
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);

  const handleChange = (field: keyof typeof formTestCase, value: string) => {
    setFormTestCase((prev) => ({ ...prev, [field]: value }));
  };

  const updateCase = async () => {
    if (!testCase?.id) return;

    setSaving(true);
    try {
      const result = await axios.post("/api/test-cases/settings", {
        ...formTestCase,
        testCaseId: testCase.id,
      });
      console.log("Test case updated:", result.data);
      if (testCase.repoId) {
        onReload(testCase.repoId); // refresh parent list
      }
      setOpen(false);
    } catch (error: any) {
      console.error(
        "Failed to update test case:",
        error.response?.data || error.message,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size={"icon"} variant={"outline"}>
            <SettingsIcon className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Testing Requirements</DialogTitle>
            <DialogDescription>
              Modifying these parameters automatically clears the pre-generated
              automation script.
            </DialogDescription>
          </DialogHeader>
          <div>
            <div className="mt-5">
              <label className="text-gray-500">TEST TITLE</label>
              <Input
                value={formTestCase.title}
                onChange={(e) => handleChange("title", e.target.value)}
                className="mt-1"
                placeholder="Test Title"
              />
            </div>
            <div className="mt-5">
              <label className="text-gray-500">DESCRIPTION/ACTION</label>
              <Textarea
                value={formTestCase.description}
                onChange={(e) => handleChange("description", e.target.value)}
                className="mt-1"
                placeholder="Description"
              />
            </div>
            <div className="mt-5">
              <label className="text-gray-500">TARGET ROUTE/PATH</label>
              <Input
                value={formTestCase.targetRoute}
                onChange={(e) => handleChange("targetRoute", e.target.value)}
                className="mt-1"
                placeholder="Target Route"
              />
            </div>
            <div className="mt-5">
              <label className="text-gray-500">EXPECTED RESULT</label>
              <Textarea
                value={formTestCase.expectedResult}
                onChange={(e) => handleChange("expectedResult", e.target.value)}
                className="mt-1"
                placeholder="Expected Result"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant={"outline"}>Cancel</Button>
            </DialogClose>
            <Button onClick={updateCase} disabled={saving}>
              {saving ? (
                <Loader2Icon className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              {saving ? "Updating..." : "Update Case"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default TestCaseSettingDialog;
