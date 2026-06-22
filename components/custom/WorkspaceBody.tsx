"use client";

import React, { useContext } from "react";
import Image from "next/image";
import { UserDetailContext } from "@/context/UserDetailContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card"; 
import EmptyWorkspace from "./EmptyWorkspace";

function WorkspaceBody() {
  const { userDetail } = useContext(UserDetailContext);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Workspace</h2>
        <div className="text-sm font-medium bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
          ⚡ Remaining Credits: {userDetail?.credits}
        </div>
      </div>

      {/* Cards Container */}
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
          <Button className="w-full sm:w-auto cursor-pointer">Connect</Button>
        </Card>

        {/* Workspace Content Card */}
        <Card>
          <CardContent className="pt-6">
            <EmptyWorkspace />
          </CardContent>
        </Card>
        
      </div>
    </div>
  );
}

export default WorkspaceBody;