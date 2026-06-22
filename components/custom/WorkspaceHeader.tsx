import React from 'react'
import Image from 'next/image'
import { UserButton } from '@clerk/nextjs'

function WorkspaceHeader() {
  return (
    // Added items-center for vertical alignment and changed to border-b for a cleaner top nav
    <div className='flex items-center justify-between w-full p-4 border-b bg-white'>
        
        {/* Logo - Added items-center and gap-3 */}
        <div className='flex items-center gap-3'>
          <Image 
            src='/logo.svg' 
            alt='logo' 
            height={40} 
            width={40} 
            className='w-auto h-auto' 
          />
          <h1 className='text-xl font-bold tracking-tight'>AutoTest-AI</h1>
        </div>
        
        {/* Menu option - Added items-center and scaled down text for standard nav sizing */}
        <ul className='flex items-center gap-6 text-sm font-medium text-gray-500'>
            <li className='hover:text-blue-600 hover:font-semibold cursor-pointer transition-all'>Workspace</li>
            <li className='hover:text-blue-600 hover:font-semibold cursor-pointer transition-all'>Pricing</li>
            <li className='hover:text-blue-600 hover:font-semibold cursor-pointer transition-all'>Support</li>
        </ul>

        {/* User Button */}
        <UserButton/>
    </div>
  )
}

export default WorkspaceHeader