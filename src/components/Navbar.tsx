
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Ship, Menu, Bell, Sun, Moon, Container, Map, Brain, BarChart, Settings } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";

const Navbar: React.FC = () => {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const location = useLocation();
  
  const [theme, setTheme] = React.useState<'light' | 'dark'>(() => {
  // Initialize from localStorage or system preference
  const stored = localStorage.getItem("theme") as 'light' | 'dark' | null;
  if (stored) return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
});

React.useEffect(() => {
  // Apply theme class on mount & whenever it changes
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
  localStorage.setItem("theme", theme);
}, [theme]);

const toggleTheme = () => {
  setTheme(prev => (prev === "light" ? "dark" : "light"));
  toast({
    title: `${theme === "light" ? "Dark" : "Light"} Mode Activated`,
    description: `Switched to ${theme === "light" ? "dark" : "light"} mode for better visibility.`,
  });
};

  
  const notificationClick = () => {
    toast({
      title: "Notifications",
      description: "You have 3 unread notifications.",
    });
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <Ship className="h-4 w-4" /> },
    { name: 'Containers', path: '/containers', icon: <Container className="h-4 w-4" /> },
    { name: 'Shipyards', path: '/shipyards', icon: <Map className="h-4 w-4" /> },
    { name: 'AI Assistance', path: '/ai-assistance', icon: <Brain className="h-4 w-4" /> },
    { name: 'Reports', path: '/reports', icon: <BarChart className="h-4 w-4" /> },
    { name: 'Settings', path: '/settings', icon: <Settings className="h-4 w-4" /> },
  ];
  
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-sm transition-all">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <Ship className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl hidden sm:inline-block">PortFlow</span>
          </Link>
        </div>
        
        {!isMobile && (
          <nav className="mx-6 flex items-center space-x-4 lg:space-x-6 hidden md:flex">
            {navItems.map((item) => (
              <Link
  key={item.path}
  to={item.path}
  className={`group relative flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary
    ${location.pathname === item.path ? "text-foreground" : "text-muted-foreground"}
  `}
>
  {item.icon}
  <span>{item.name}</span>

  {/* Animated underline */}
  <span
    className={`absolute left-0 -bottom-0.5 h-0.5 w-full bg-primary 
      origin-left transform transition-transform duration-300 ease-out
      ${location.pathname === item.path ? "scale-x-100" : "scale-x-0"} 
      group-hover:scale-x-100
    `}
  />
</Link>






            ))}
          </nav>
        )}
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme} 
            className="text-muted-foreground"
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={notificationClick}
            className="text-muted-foreground"
          >
            <Bell className="h-5 w-5" />
          </Button>
          
          {isMobile && (
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <nav className="flex flex-col gap-4 mt-8">
                  {navItems.map((item) => (
                    <Link 
                      key={item.path}
                      to={item.path} 
                      className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md ${
                        location.pathname === item.path 
                          ? 'bg-primary/10 text-primary' 
                          : 'hover:bg-muted'
                      }`}
                    >
                      {item.icon}
                      <span>{item.name}</span>
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
