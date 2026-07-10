import React, { useState } from 'react'
import { TestCase } from './UserRepoList';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Play, RefreshCcw, Loader2Icon } from 'lucide-react';
import { Button } from '../ui/button';
import TestCaseSettingDialog from './TestCaseSettingDialog';
import axios from 'axios';

type Props = {
  testCases: TestCase[];
  onReload: (repoId: number) => any;
  baseUrl?: string;
};

function TestCaseList({ testCases, onReload, baseUrl }: Props) {
  const [selectedTestCases, setSelectedTestCases] = useState<TestCase[]>([]);
  const [running, setRunning] = useState(false);

  const handleSelectedTestCase = (checked: boolean | string, testCase: TestCase) => {
    if (checked) {
      setSelectedTestCases((prev) => [...prev, testCase]);
    } else {
      setSelectedTestCases((prev) => prev.filter((item) => item.id !== testCase.id));
    }
  };

  const repoId = testCases[0]?.repoId;

  const runSelectedTestCases = async () => {
    if (selectedTestCases.length === 0) return;

    setRunning(true);
    try {
      for (const testCase of selectedTestCases) {
        await axios.post("/api/test-cases/run", {
          testCaseId: testCase.id,
          baseUrl: baseUrl || "http://localhost:3000",
          mode: "generate",
        });
      }
      setSelectedTestCases([]);
      if (repoId) onReload(repoId);
    } catch (error: any) {
      console.log("Failed to run test cases:", error.response?.data || error.message);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div>
      <div className='flex items-center justify-between'>
        <h2 className='font-medium'>Generated Test Cases</h2>
        <Button size={'sm'} onClick={() => repoId && onReload(repoId)}>
          <RefreshCcw className='h-3 w-3 mr-1' />Refresh
        </Button>
      </div>
      <div className='border rounded-md mt-3'>
        {testCases.map((testCase, index) => (
          <div key={testCase.id ?? index} className='p-4 border-b flex items-center justify-between'>
            <div className='flex gap-3 items-center'>
              <Checkbox
                checked={selectedTestCases.some((item) => item.id === testCase.id)}
                onCheckedChange={(checked) => handleSelectedTestCase(checked, testCase)}
              />
              <h2>{testCase.title}</h2>
              <p className='text-xs text-gray-500'>{testCase.description}</p>
            </div>

            <div className='gap-4 flex items-center'>
              <Badge variant={"secondary"}>{testCase?.type}</Badge>
              {testCase?.status === 'failed' && <Badge variant={"destructive"} className="font-normal">Failed</Badge>}
              {testCase?.status === 'passed' && <Badge variant={"default"} className="bg-green-600 font-normal">Passed</Badge>}
              {testCase?.status === 'running' && <Badge variant={"default"} className="bg-yellow-500 font-normal">Running</Badge>}
              {(!testCase?.status || testCase.status === 'generated') && (
                <Badge variant={"outline"} className="font-normal">Pending</Badge>
              )}

              <TestCaseSettingDialog testCase={testCase} onReload={onReload} />
            </div>
          </div>
        ))}

        <div className='p-4 flex items-center justify-between bg-gray-100'>
          <h2 className="font-medium text-gray-800">Run Selected Test Case</h2>
          <Button disabled={selectedTestCases.length === 0 || running} onClick={runSelectedTestCases}>
            {running ? (
              <Loader2Icon className='h-4 w-4 mr-2 animate-spin' />
            ) : (
              <Play className='h-4 w-4 mr-2' />
            )}
            {running ? "Running..." : "Run"}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default TestCaseList