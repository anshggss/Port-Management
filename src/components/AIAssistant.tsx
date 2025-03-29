
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Brain, Send, Cpu, ListFilter, Sparkles } from "lucide-react";

interface Suggestion {
  id: number;
  message: string;
  type: 'container-optimize' | 'route-suggestion' | 'logistics-advice';
}

const initialSuggestions: Suggestion[] = [
  {
    id: 1,
    message: "Container C7291 is blocked. Based on current port traffic patterns, moving it to location E06 would optimize flow.",
    type: 'container-optimize'
  },
  {
    id: 2,
    message: "High volume expected from Singapore next week. Consider reorganizing South Dock to increase capacity by 15%.",
    type: 'logistics-advice'
  },
  {
    id: 3,
    message: "For container C5467, an alternative route through the Eastern channel would reduce transit time by approximately 2 hours.",
    type: 'route-suggestion'
  }
];

const AIAssistant: React.FC = () => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>(initialSuggestions);
  const [userInput, setUserInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  
  const handleSendMessage = () => {
    if (!userInput.trim()) return;
    
    setIsProcessing(true);
    
    // Simulate AI processing
    setTimeout(() => {
      const newSuggestion: Suggestion = {
        id: Date.now(),
        message: generateAIResponse(userInput),
        type: Math.random() > 0.6 
          ? 'container-optimize' 
          : Math.random() > 0.5 
            ? 'route-suggestion' 
            : 'logistics-advice'
      };
      
      setSuggestions([newSuggestion, ...suggestions]);
      setUserInput('');
      setIsProcessing(false);
      
      toast({
        title: "AI Assistant",
        description: "New suggestion generated",
      });
    }, 1500);
  };
  
  // Generate a semi-realistic AI response based on user input
  const generateAIResponse = (input: string): string => {
    const containerIds = ['C1024', 'C3856', 'C7291', 'C5467', 'C9023'];
    const locations = ['A12', 'B05', 'D14', 'C08', 'A01', 'E06', 'F11'];
    const ports = ['Rotterdam', 'Singapore', 'Hamburg', 'Dubai', 'New York', 'Shanghai'];
    
    const randomContainer = containerIds[Math.floor(Math.random() * containerIds.length)];
    const randomLocation = locations[Math.floor(Math.random() * locations.length)];
    const randomPort = ports[Math.floor(Math.random() * ports.length)];
    
    const responses = [
      `Based on current traffic patterns, container ${randomContainer} should be moved to location ${randomLocation} to optimize port flow.`,
      `Analysis shows that changing the route for shipments to ${randomPort} could reduce transit time by 8%.`,
      `Reorganizing the containers in section ${randomLocation.charAt(0)} could increase operational efficiency by approximately 12%.`,
      `Weather forecast indicates potential delays for routes to ${randomPort}. Consider expediting container ${randomContainer}.`,
      `Congestion detected in zone ${randomLocation.charAt(0)}. Recommend redistributing containers to zones D and E.`
    ];
    
    // If the user input mentions specific containers or locations, try to incorporate them
    if (input.includes('C')) {
      for (const containerId of containerIds) {
        if (input.includes(containerId)) {
          return `For container ${containerId}, I recommend relocating to position ${randomLocation} to reduce handling time by approximately 25%.`;
        }
      }
    }
    
    if (input.toLowerCase().includes('route') || input.toLowerCase().includes('path')) {
      return `Based on current sea conditions and port congestion, the optimal route to ${randomPort} would save approximately 6 hours of transit time.`;
    }
    
    return responses[Math.floor(Math.random() * responses.length)];
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };
  
  return (
    <Card className="flex flex-col h-full overflow-hidden card-glass">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary animate-pulse-gentle" />
          <CardTitle>AI Assistant</CardTitle>
        </div>
        <CardDescription>Smart container management suggestions</CardDescription>
      </CardHeader>
      
      <CardContent className="p-0 flex-grow overflow-hidden">
        <ScrollArea className="h-[300px] p-4 pt-0">
          <div className="space-y-4">
            {suggestions.map((suggestion) => (
              <div 
                key={suggestion.id} 
                className="p-3 rounded-lg bg-primary/5 border border-primary/10 animate-slide-up"
              >
                <div className="flex items-start gap-2 mb-1">
                  {suggestion.type === 'container-optimize' ? (
                    <ListFilter className="h-4 w-4 text-blue-500 mt-1 shrink-0" />
                  ) : suggestion.type === 'route-suggestion' ? (
                    <Cpu className="h-4 w-4 text-purple-500 mt-1 shrink-0" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-amber-500 mt-1 shrink-0" />
                  )}
                  <p className="text-sm text-foreground">{suggestion.message}</p>
                </div>
                <div className="flex justify-end">
                  <Button variant="ghost" size="sm" className="h-6 text-xs hover:text-primary hover:bg-primary/10">
                    Apply Suggestion
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
      
      <CardFooter className="pt-4 pb-2">
        <div className="flex w-full items-center space-x-2">
          <Input
            placeholder="Ask about container optimization..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
            className="flex-grow"
          />
          <Button 
            onClick={handleSendMessage} 
            disabled={!userInput.trim() || isProcessing}
            className="shrink-0"
          >
            {isProcessing ? 
              <Cpu className="h-4 w-4 animate-pulse" /> : 
              <Send className="h-4 w-4" />
            }
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default AIAssistant;
