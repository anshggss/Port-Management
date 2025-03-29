
import React from 'react';
import { Helmet } from 'react-helmet';
import Navbar from '@/components/Navbar';
import AIAssistant from '@/components/AIAssistant';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, ArrowRight } from 'lucide-react';

const AIAssistance = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-secondary/20">
      <Helmet>
        <title>AI Assistance | PortFlow</title>
      </Helmet>
      <Navbar />
      
      <main className="flex-1 container py-6">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">AI Assistance</h1>
            <p className="text-muted-foreground">Intelligent suggestions for container management and optimization</p>
          </div>
          
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="animate-fade-in">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-primary" />
                    <CardTitle>Container Retrieval Strategy</CardTitle>
                  </div>
                  <CardDescription>
                    AI-powered suggestions for retrieving blocked containers
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                      <h3 className="font-medium mb-2">Container C7291 (Blocked)</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        This container is blocked by 3 other containers. Here's the most efficient retrieval strategy:
                      </p>
                      
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <div className="bg-primary/20 text-primary font-medium rounded-full w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
                            1
                          </div>
                          <div>
                            <p className="text-sm font-medium">Move container C8754 to position E06</p>
                            <p className="text-xs text-muted-foreground">Estimated time: 5 minutes</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-2">
                          <div className="bg-primary/20 text-primary font-medium rounded-full w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
                            2
                          </div>
                          <div>
                            <p className="text-sm font-medium">Move container C3495 to position B12</p>
                            <p className="text-xs text-muted-foreground">Estimated time: 7 minutes</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-2">
                          <div className="bg-primary/20 text-primary font-medium rounded-full w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
                            3
                          </div>
                          <div>
                            <p className="text-sm font-medium">Move container C1278 to position C08</p>
                            <p className="text-xs text-muted-foreground">Estimated time: 4 minutes</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-2">
                          <div className="bg-primary/20 text-primary font-medium rounded-full w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
                            4
                          </div>
                          <div>
                            <p className="text-sm font-medium">Retrieve container C7291</p>
                            <p className="text-xs text-muted-foreground">Estimated time: 3 minutes</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Total estimated time: 19 minutes</span>
                        <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
                          Apply strategy <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
                      <h3 className="font-medium mb-2">Shipyard Layout Optimization</h3>
                      <p className="text-sm text-muted-foreground">
                        Based on current container flow and historical patterns, we suggest the following layout improvements:
                      </p>
                      <ul className="list-disc list-inside text-sm mt-2 space-y-1 text-muted-foreground">
                        <li>Create a dedicated fast lane for high-priority containers in Zone A</li>
                        <li>Reorganize refrigerated containers to be closer to power sources</li>
                        <li>Group hazardous materials in Section D2 for better monitoring</li>
                      </ul>
                      <p className="text-sm mt-3 text-primary hover:underline cursor-pointer">View detailed optimization plan</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="animate-fade-in">
              <AIAssistant />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AIAssistance;
