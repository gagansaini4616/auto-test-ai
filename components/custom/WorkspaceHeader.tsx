import React from 'react'
import Image from 'next/image'
import { UserButton } from '@clerk/nextjs'

function WorkspaceHeader() {
  return (
    <div className='flex w-full justify-between p-4'>
        {/*Logo*/}
        <Image src={'/logo.svg'} alt='logo' height={50} width={50}/>
        {/*Menu option*/}
        <ul className='flex gap-5 text-xl'>
            <li className='hover:text-blue-600 cursor-pointer'>Workspace</li>
            <li className='hover:text-blue-600 cursor-pointer'>Pricing</li>
            <li className='hover:text-blue-600 cursor-pointer'>Support</li>
        </ul>

        {/*User Button*/}
        <UserButton/>
    </div>
  )
}

export default WorkspaceHeader