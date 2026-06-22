"use client";

import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { UserDetailContext } from "@/context/UserDetailContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card"; 
import EmptyWorkspace from "./EmptyWorkspace";
import axios from "axios";
//import { cookies } from "next/headers";
 function WorkspaceBody() {

 
  const { userDetail } = useContext(UserDetailContext);
  const [token, setToken] = useState('');
  
  const onAddRepo = async () => {
    window.location.href = '/api/github';
    
  }
  useEffect(() => {
    GetGithubUserToken();
  })
  const GetGithubUserToken = async () => {
    const result = await axios.get('/api/github/token');
    console.log("Token fetched successfully:", result.data);
    setToken(result.data.token);
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">      
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Workspace</h2>
        <div className="text-sm font-medium bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
          ⚡ Remaining Credits: {userDetail?.credits}
        </div>
      </div>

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
          
          {/* onClick moved directly to the Button */}
          <Button 
            className="w-full sm:w-auto cursor-pointer" 
            onClick={onAddRepo}
          >
            Connect
          </Button>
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