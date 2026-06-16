"use client";

import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { useContext } from "react";
import { UserDetailContext } from "@/context/UserDetailContext";
import { Beaker } from "lucide-react"; 

export default function Navbar() {
  const { userDetail } = useContext(UserDetailContext);

  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b bg-white dark:bg-zinc-950">
      <div className="flex items-center gap-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <Beaker className="w-5 h-5 text-blue-600" />
          <span>AutoTest-AI</span>
        </Link>
        
        <div className="hidden md:flex gap-5 text-sm font-medium text-gray-500 dark:text-gray-400">
          <Link href="/dashboard" className="hover:text-black dark:hover:text-white transition-colors">Dashboard</Link>
          <Link href="/scenarios" className="hover:text-black dark:hover:text-white transition-colors">Scenarios</Link>
          <Link href="/reports" className="hover:text-black dark:hover:text-white transition-colors">Reports</Link>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        {userDetail && (
          <div className="text-sm font-medium bg-gray-100 dark:bg-zinc-900 px-3 py-1.5 rounded-full">
            ⚡ {userDetail?.credits} Credits
          </div>
        )}
        <UserButton />
      </div>
    </nav>
  );
}