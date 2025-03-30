
import React from 'react';
import { Helmet } from 'react-helmet';
import Navbar from '@/components/Navbar';
import ContainerTable from '@/components/ContainerTable';

const Containers = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-secondary/20">
      <Helmet>
        <title>Containers | PortFlow</title>
      </Helmet>
      <Navbar />
      
      <main className="flex-1 container py-6">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Container Management</h1>
            <p className="text-muted-foreground">Track arrivals, departures, schedule movements, and view container history</p>
          </div>
          
          <div className="animate-fade-in">
            <ContainerTable />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Containers;
