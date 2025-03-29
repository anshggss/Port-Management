
import React from 'react';
import { Helmet } from 'react-helmet';
import Navbar from '@/components/Navbar';
import ThreeScene from '@/components/ThreeScene';
import { Button } from '@/components/ui/button';
import { Map, Dices } from 'lucide-react';

const Shipyards = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-secondary/20">
      <Helmet>
        <title>Shipyards | PortFlow</title>
      </Helmet>
      <Navbar />
      
      <main className="flex-1 container py-6">
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Shipyard Visualization</h1>
              <p className="text-muted-foreground">Interactive 3D view of your port and container placement</p>
            </div>
            
            <Button variant="ghost" size="sm" className="gap-1">
              <Dices className="h-4 w-4" />
              <span className="text-xs">Simulate Traffic</span>
            </Button>
          </div>
          
          <div className="rounded-lg overflow-hidden h-[600px] card-glass animate-fade-in">
            <ThreeScene />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card-glass p-4 rounded-lg">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <Map className="h-4 w-4 text-primary" />
                Shipyard Statistics
              </h3>
              <p className="text-sm text-muted-foreground">Total containers: 428</p>
              <p className="text-sm text-muted-foreground">Available space: 62%</p>
              <p className="text-sm text-muted-foreground">Optimization level: Good</p>
            </div>
            
            <div className="card-glass p-4 rounded-lg">
              <h3 className="font-medium mb-2">Zone Distribution</h3>
              <p className="text-sm text-muted-foreground">Zone A: 124 containers</p>
              <p className="text-sm text-muted-foreground">Zone B: 98 containers</p>
              <p className="text-sm text-muted-foreground">Zone C: 104 containers</p>
              <p className="text-sm text-muted-foreground">Zone D: 102 containers</p>
            </div>
            
            <div className="card-glass p-4 rounded-lg">
              <h3 className="font-medium mb-2">Container Types</h3>
              <p className="text-sm text-muted-foreground">Standard: 302 (70.5%)</p>
              <p className="text-sm text-muted-foreground">Refrigerated: 64 (15%)</p>
              <p className="text-sm text-muted-foreground">Hazardous: 32 (7.5%)</p>
              <p className="text-sm text-muted-foreground">Other: 30 (7%)</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Shipyards;
