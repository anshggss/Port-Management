
import React from 'react';
import { Helmet } from 'react-helmet';
import Navbar from '@/components/Navbar';
import PortAnalytics from '@/components/PortAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, FileText, Download, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Reports = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-secondary/20">
      <Helmet>
        <title>Reports | PortFlow</title>
      </Helmet>
      <Navbar />
      
      <main className="flex-1 container py-6">
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Reports & Analytics</h1>
              <p className="text-muted-foreground">Monitor and analyze port performance and operations</p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="h-4 w-4" />
                <span>Filter</span>
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                <span>Export</span>
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <BarChart className="h-4 w-4 text-primary" />
                  Container Throughput
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,245</div>
                <p className="text-xs text-muted-foreground">+12% from last month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Operating Efficiency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">87%</div>
                <p className="text-xs text-muted-foreground">+3% from last month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Average Dwell Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3.2 days</div>
                <p className="text-xs text-muted-foreground">-0.5 days from last month</p>
              </CardContent>
            </Card>
          </div>
          
          <div className="animate-fade-in">
            <h2 className="text-xl font-semibold mb-4">Performance Analytics</h2>
            <PortAnalytics />
          </div>
          
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-semibold">Recent Reports</h2>
            
            <div className="space-y-2">
              {[
                { title: "Monthly Operations Summary", date: "July 2023", pages: 12 },
                { title: "Quarterly Performance Review", date: "Q2 2023", pages: 28 },
                { title: "Container Flow Analysis", date: "June 2023", pages: 8 },
                { title: "Efficiency Improvement Report", date: "May 2023", pages: 15 }
              ].map((report, index) => (
                <Card key={index} className="hover:bg-accent/10 transition-colors">
                  <CardContent className="p-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-primary" />
                      <div>
                        <h3 className="font-medium text-sm">{report.title}</h3>
                        <p className="text-xs text-muted-foreground">{report.date} • {report.pages} pages</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reports;
