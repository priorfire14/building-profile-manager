import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Bell, Settings, ChevronDown, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import firefliLogo from "@assets/Firefli_Logo_1773326116884.png";

const Header = () => {
  const [location] = useLocation();
  const [user] = useState({
    name: "Justin Courtney",
    initials: "JC"
  });

  const navLinks = [
    { href: "/", label: "Dashboard" },
  ];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo + Brand */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="flex-shrink-0">
              <img
                src={firefliLogo}
                alt="Firefli Company"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div className="hidden sm:flex flex-col leading-tight">
              <span
                className="text-xs font-semibold tracking-firefli uppercase"
                style={{ color: "#C5E64D", letterSpacing: "0.15em" }}
              >
                FIREFLI COMPANY
              </span>
              <span
                className="text-sm font-semibold tracking-wide"
                style={{ color: "#1D2F53" }}
              >
                Building Profile Manager
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  location === link.href
                    ? "text-white"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                }`}
                style={
                  location === link.href
                    ? { backgroundColor: "#1D2F53" }
                    : {}
                }
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center space-x-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                  >
                    <Bell className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Notifications</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Settings</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* User Avatar */}
            <div className="flex items-center space-x-2 pl-2 border-l border-gray-200">
              <Avatar
                className="h-8 w-8 text-white text-xs font-semibold"
                style={{ backgroundColor: "#1D2F53" }}
              >
                <AvatarFallback
                  className="text-white text-xs font-semibold"
                  style={{ backgroundColor: "#1D2F53" }}
                >
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden sm:block text-sm font-medium text-gray-700">
                {user.name}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Lime accent stripe */}
      <div className="h-0.5 w-full" style={{ backgroundColor: "#C5E64D" }} />
    </header>
  );
};

export default Header;
