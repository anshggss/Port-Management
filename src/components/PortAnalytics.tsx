
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Badge } from "@/components/ui/badge";
import { ArrowUp, ArrowDown, BarChart3, Ship } from 'lucide-react';

const containerTypeData = [
  { name: 'Standard', value: 60 },
  { name: 'Refrigerated', value: 15 },
  { name: 'Hazardous', value: 10 },
  { name: 'Oversized', value: 15 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const portTrafficData = [
  { day: 'Mon', incoming: 30, outgoing: 25 },
  { day: 'Tue', incoming: 40, outgoing: 30 },
  { day: 'Wed', incoming: 45, outgoing: 35 },
  { day: 'Thu', incoming: 55, outgoing: 40 },
  { day: 'Fri', incoming: 60, outgoing: 48 },
  { day: 'Sat', incoming: 50, outgoing: 43 },
  { day: 'Sun', incoming: 35, outgoing: 30 },
];

const PortAnalytics: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
      <Card className="card-glass">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Container Types
            </CardTitle>
            <Badge variant="outline" className="text-primary">Today</Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-[220px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={containerTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {containerTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      <Card className="card-glass">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Ship className="h-4 w-4" />
              Port Traffic
            </CardTitle>
            <div className="flex gap-2">
              <div className="flex items-center gap-1 text-xs">
                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                <span>Incoming</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <span>Outgoing</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-[220px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={portTrafficData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="incoming" 
                  stroke="#3B82F6" 
                  activeDot={{ r: 8 }} 
                  strokeWidth={2} 
                />
                <Line 
                  type="monotone" 
                  dataKey="outgoing" 
                  stroke="#10B981" 
                  strokeWidth={2} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      <div className="md:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="card-glass">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-muted-foreground text-sm">Total Containers</p>
                <h3 className="text-2xl font-bold mt-1">857</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
            </div>
            <div className="flex items-center mt-2 text-green-600 dark:text-green-400">
              <ArrowUp className="h-4 w-4 mr-1" />
              <span className="text-xs font-medium">5.3% from last week</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-glass">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-muted-foreground text-sm">Avg Handling Time</p>
                <h3 className="text-2xl font-bold mt-1">2.4h</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-600 dark:text-teal-400">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="flex items-center mt-2 text-green-600 dark:text-green-400">
              <ArrowDown className="h-4 w-4 mr-1" />
              <span className="text-xs font-medium">12% improvement</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-glass">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-muted-foreground text-sm">Vessels In Port</p>
                <h3 className="text-2xl font-bold mt-1">14</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>
            <div className="flex items-center mt-2 text-amber-600 dark:text-amber-400">
              <span className="text-xs font-medium">2 arriving today</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-glass">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-muted-foreground text-sm">Port Efficiency</p>
                <h3 className="text-2xl font-bold mt-1">92%</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div className="flex items-center mt-2 text-green-600 dark:text-green-400">
              <ArrowUp className="h-4 w-4 mr-1" />
              <span className="text-xs font-medium">3.2% from last month</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PortAnalytics;
