import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  Bell,
  Settings,
  Building,
  User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const Header = () => {
  const [, setLocation] = useLocation();
  
  // For a real app, we would fetch this from an API
  // Simple mock for the avatar and user info
  const [user] = useState({
    name: "John Doe",
    initials: "JD"
  });

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Link href="/">
            <a className="flex items-center space-x-4">
              <Building className="h-8 w-8 text-primary-500" />
              <h1 className="text-xl font-semibold text-neutral-900">Building Profile Manager</h1>
            </a>
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-neutral-50 text-neutral-500 hover:text-neutral-700">
                  <Bell className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Notifications</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-neutral-50 text-neutral-500 hover:text-neutral-700">
                  <Settings className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Settings</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <div className="flex items-center">
            <Avatar className="h-8 w-8 bg-primary-200 text-primary-700">
              <AvatarFallback>{user.initials}</AvatarFallback>
            </Avatar>
            <span className="ml-2 text-sm font-medium text-neutral-700">{user.name}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
