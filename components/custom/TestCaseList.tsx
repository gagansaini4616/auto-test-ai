import React, { useState } from 'react'
import { TestCase } from './UserRepoList';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Play, RefreshCcw, SettingsIcon } from 'lucide-react';
import { Button } from '../ui/button';

type Props = {
  testCases: TestCase[];
  onReload: (repoId: number) => void;
};

function TestCaseList({ testCases, onReload }: Props) {
  const [selectedTestCases, setSelectedTestCases] = useState<TestCase[]>([]);

  const handleSelectedTestCase = (checked: boolean | string, testCase: TestCase) => {
    if (checked) {
      setSelectedTestCases((prev) => [...prev, testCase]);
    } else {
      setSelectedTestCases((prev) => prev.filter((item) => item.id !== testCase.id));
    }
  };

  const repoId = testCases[0]?.repoId;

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
              <Badge variant={"secondary"}>{testCase.status ?? "Pending"}</Badge>
              <Button size={'icon'} variant={'outline'}>
                <SettingsIcon className='h-4 w-4' />
              </Button>
            </div>
          </div>
        ))}

        <div className='p-4 flex items-center justify-between bg-gray-100'>
          <h2 className="font-medium text-gray-800">Run Selected Test Case</h2>
          <Button disabled={selectedTestCases.length === 0}>
            <Play className='h-4 w-4 mr-2' />Run Selected
          </Button>
        </div>
      </div>
    </div>
  )
}

export default TestCaseList