
  import React from 'react';
  import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
  import { Button } from "@/components/ui/button";
  import { MoveHorizontal, Boxes, Map, Dices, LayoutGrid } from "lucide-react";
  import Navbar from '@/components/Navbar';
  import ThreeScene from '@/components/ThreeScene';
  import ContainerTable from '@/components/ContainerTable';
  import AIAssistant from '@/components/AIAssistant';
  import PortAnalytics from '@/components/PortAnalytics';

  const Index = () => {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-secondary/20">
        <Navbar />
        
        <main className="flex-1 container py-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-center sm:text-left">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Port Management</h1>
                <p className="text-muted-foreground">Monitor and optimize your port operations with AI assistance.</p>
              </div>
  
              <div className="flex items-center gap-2">
                <Button variant="outline" className="gap-2">
                  <MoveHorizontal className="h-4 w-4" />
                  <span className="hidden sm:inline">Optimize Layout</span>
                </Button>
                <Button className="gap-2">
                  <Boxes className="h-4 w-4" />
                  <span className="hidden sm:inline">Manage Containers</span>
                </Button>
              </div>
            </div>

            
            <div className="flex flex-col w-full">
              <div className="flex w-full flex-col">
                <Tabs defaultValue="table" className="w-full"> 
                  <div className="flex justify-between items-center mb-4">
                    <TabsList>
                      <TabsTrigger value="table" className="gap-2">
                        <LayoutGrid className="h-4 w-4" />
                        <span>Table View</span>
                      </TabsTrigger>
                      <TabsTrigger value="map" className="gap-2">
                        <Map className="h-4 w-4" />
                        <span>3D View</span>
                      </TabsTrigger>
                    </TabsList>
                    
                    <Button variant="ghost" size="sm" className="gap-1">
                      <Dices className="h-4 w-4" />
                      <span className="text-xs">Simulate Traffic</span>
                    </Button>
                  </div>
                  
                  <TabsContent value="table" className="mt-0">
                    <ContainerTable />
                  </TabsContent>
                  
                  <TabsContent value="map" className="mt-0">
                    <div className="rounded-lg overflow-hidden h-[500px] card-glass">
                      <ThreeScene />
                    </div>
                  </TabsContent>
                </Tabs>
                
                {/* Port Analytics */}
                <div className="animate-fade-in mt-4">
                  <h2 className="text-xl font-semibold mb-4">Port Analytics</h2>
                  <PortAnalytics />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  };

  export default Index;
