
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Ship, Menu, Bell, Sun, Moon, Search } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";

const Navbar: React.FC = () => {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  
  const [theme, setTheme] = React.useState<'light' | 'dark'>('light');
  
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark');
    
    toast({
      title: `${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)} Mode Activated`,
      description: `Switched to ${newTheme} mode for better visibility.`,
    });
  };
  
  React.useEffect(() => {
    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
  }, []);
  
  const notificationClick = () => {
    toast({
      title: "Notifications",
      description: "You have 3 unread notifications.",
    });
  };
  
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
            <Link 
              to="/" 
              className="text-sm font-medium transition-colors hover:text-primary border-b-2 border-primary"
            >
              Dashboard
            </Link>
            <Link 
              to="#" 
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Containers
            </Link>
            <Link 
              to="#" 
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Vessels
            </Link>
            <Link 
              to="#" 
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Reports
            </Link>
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
                  <Link 
                    to="/" 
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded-md bg-primary/10 text-primary"
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="#" 
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-muted"
                  >
                    Containers
                  </Link>
                  <Link 
                    to="#" 
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-muted"
                  >
                    Vessels
                  </Link>
                  <Link 
                    to="#" 
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-muted"
                  >
                    Reports
                  </Link>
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
