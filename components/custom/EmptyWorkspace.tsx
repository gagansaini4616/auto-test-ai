import React from 'react';
import Image from 'next/image';
import { Button } from '../ui/button';
import { Link } from 'lucide-react';

function EmptyWorkspace() {
  return (
    <div className='flex flex-col items-center justify-center py-12'>
        <Image 
          src="/open-folder.png" 
          alt="folder" 
          height={80} 
          width={80} 
          className="w-auto h-auto opacity-80"
        />
        
        <h2 className='text-2xl font-semibold mt-6 mb-3'>
          No repositories found
        </h2>

        <p className='text-center text-gray-500 dark:text-gray-400 max-w-sm mb-8'>
            Connect your GitHub account and add a repository to generate and run test cases.
        </p>
        
        {/* Fixed icon spacing by using flex and gap-2 */}
        <Button className='cursor-pointer flex items-center gap-2'>
          <Link className='h-4 w-4' />
          Connect GitHub
        </Button>
    </div>
  );
}

export default EmptyWorkspace;