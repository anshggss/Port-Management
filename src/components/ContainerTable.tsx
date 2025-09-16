import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Trash2,
  Edit,
  PlusCircle,
  Search,
  MoreHorizontal,
  Calendar,
  History,
  Clock,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format, isFuture, isPast } from "date-fns";
import { cn } from "@/lib/utils";
import { useContainers } from "@/hooks/useContainers";
import { useScheduledMoves } from "@/hooks/useScheduledMoves";
import { useMovementHistory } from "@/hooks/useMovementHistory";
import { Container, ScheduledMove } from "@/types/container";

// Using Container and ScheduledMove types from types/container.ts

const ContainerTable: React.FC = () => {
  // Use the API hooks for containers and scheduled moves
  const {
    containers,
    isLoading,
    error,
    createContainer,
    updateContainer,
    deleteContainer,
    isCreating,
    isUpdating,
    isDeleting,
  } = useContainers();
  
  const {
    scheduledMoves,
    upcomingMoves,
    isLoading: isLoadingMoves,
    isLoadingUpcoming,
    createMove,
    updateMove,
    completeMove,
    deleteMove,
    isCreating: isCreatingMove,
    isCompleting,
    isDeleting: isDeletingMove,
  } = useScheduledMoves();
  
  const {
    movementHistory,
    isLoading: isLoadingHistory,
    error: historyError,
  } = useMovementHistory();
  const [searchTerm, setSearchTerm] = useState("");
  const [editContainer, setEditContainer] = useState<Container | null>(null);
  const [newContainer, setNewContainer] = useState<Partial<Container>>({
    container_number: "",
    location: "",
    status: "arrived",
    type: "standard",
    size: "20ft",
    weight: 0,
    destination: "",
  });
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [newScheduledMove, setNewScheduledMove] = useState<
    Partial<ScheduledMove> & { date?: Date }
  >({
    container_id: 0,
    from_location: "",
    to_location: "",
    scheduled_time: new Date().toISOString(),
    date: new Date(), // Add date property for the calendar picker
    reason: "",
    assigned_to: "",
    notes: "",
  });
  const [selectedContainer, setSelectedContainer] = useState<Container | null>(
    null
  );
  const [isScheduleMoveDialogOpen, setIsScheduleMoveDialogOpen] =
    useState(false);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filteredContainers = containers.filter((container) => {
    // Filter by search term
    const matchesSearch = (
      container.container_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      container.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      container.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      container.destination?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Apply tab filtering - simplified for now since we don't have scheduled moves in API yet
    return matchesSearch;
  });

  const handleCreate = async () => {
    try {
      await createContainer(newContainer as Omit<Container, 'id' | 'arrived_at' | 'updated_at'>);
      setNewContainer({
        container_number: "",
        location: "",
        status: "arrived",
        type: "standard",
        size: "20ft",
        weight: 0,
        destination: "",
      });
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Failed to create container:', error);
      // You can add proper error handling/toast notification here
    }
  };

  const handleEdit = (container: Container) => {
    setEditContainer(container);
  };

  const handleSaveEdit = async () => {
    if (!editContainer) return;

    try {
      await updateContainer({ 
        id: editContainer.id.toString(), 
        data: editContainer 
      });
      setEditContainer(null);
    } catch (error) {
      console.error('Failed to update container:', error);
      // You can add proper error handling/toast notification here
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteContainer(id.toString());
    } catch (error) {
      console.error('Failed to delete container:', error);
      // You can add proper error handling/toast notification here
    }
  };

  const handleCompleteMove = async (moveId: number) => {
    try {
      await completeMove(moveId);
    } catch (error) {
      console.error('Failed to complete move:', error);
    }
  };

  const handleAddScheduledMove = async () => {
    if (!selectedContainer || !newScheduledMove.to_location || (!newScheduledMove.date && !newScheduledMove.scheduled_time)) {
      console.error('Missing required fields:', { 
        selectedContainer: !!selectedContainer, 
        toLocation: !!newScheduledMove.to_location, 
        date: !!newScheduledMove.date,
        scheduled_time: !!newScheduledMove.scheduled_time 
      });
      return;
    }

    try {
      // Convert date to ISO string if date is provided
      const scheduledTime = newScheduledMove.date 
        ? newScheduledMove.date.toISOString() 
        : newScheduledMove.scheduled_time;

      await createMove({
        container_id: selectedContainer.id,
        from_location: newScheduledMove.from_location || selectedContainer.location,
        to_location: newScheduledMove.to_location,
        scheduled_time: scheduledTime,
        reason: newScheduledMove.reason,
        assigned_to: newScheduledMove.assigned_to,
        notes: newScheduledMove.notes,
        status: 'pending', // Ensure status is set
      } as Omit<ScheduledMove, 'id' | 'created_at' | 'updated_at' | 'completed_at' | 'container_number'>);

      // Reset form
      setNewScheduledMove({
        container_id: 0,
        from_location: "",
        to_location: "",
        scheduled_time: new Date().toISOString(),
        date: new Date(),
        reason: "",
        assigned_to: "",
        notes: "",
      });
      setIsScheduleMoveDialogOpen(false);
      
      console.log('Scheduled move created successfully');
    } catch (error) {
      console.error('Failed to create scheduled move:', error);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof Container
  ) => {
    if (editContainer) {
      setEditContainer({
        ...editContainer,
        [field]: e.target.value,
      });
    }
  };

  const handleNewContainerChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof Container
  ) => {
    setNewContainer({
      ...newContainer,
      [field]: e.target.value,
    });
  };

  const handleDateChange = (
    date: Date | undefined,
    field: "arrivedAt" | "departedAt"
  ) => {
    if (editContainer && date) {
      setEditContainer({
        ...editContainer,
        [field]: date,
      });
    }
  };

  const handleNewContainerDateChange = (
    date: Date | undefined,
    field: "arrivedAt" | "departedAt"
  ) => {
    if (date) {
      setNewContainer({
        ...newContainer,
        [field]: date,
      });
    }
  };

  const handleNewMoveChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof ScheduledMove
  ) => {
    setNewScheduledMove({
      ...newScheduledMove,
      [field]: e.target.value,
    });
  };

  const handleNewMoveDateChange = (date: Date | undefined) => {
    if (date) {
      setNewScheduledMove({
        ...newScheduledMove,
        date,
        scheduled_time: date.toISOString(), // Also update scheduled_time for consistency
      });
    }
  };

  const filteredHistory = movementHistory.filter(
    (entry) =>
      entry.container_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.container_id.toString().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="text-center py-10">
          <p className="text-muted-foreground">Loading containers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="text-center py-10">
          <p className="text-red-600">Error loading containers: {error.message}</p>
          <Button 
            onClick={() => window.location.reload()} 
            variant="outline" 
            className="mt-2"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search containers..."
            value={searchTerm}
            onChange={handleSearch}
            className="pl-9 transition-all focus-within:ring-1 focus-within:ring-primary"
          />
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 whitespace-nowrap">
              <PlusCircle className="h-4 w-4" />
              Add Container
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
              <DialogTitle>Create New Container</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="new-container-number" className="text-sm font-medium">
                    Container Number
                  </label>
                  <Input
                    id="new-container-number"
                    value={newContainer.container_number}
                    onChange={(e) => handleNewContainerChange(e, "container_number")}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="new-location" className="text-sm font-medium">
                    Location
                  </label>
                  <Input
                    id="new-location"
                    value={newContainer.location}
                    onChange={(e) => handleNewContainerChange(e, "location")}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label htmlFor="new-type" className="text-sm font-medium">
                    Type
                  </label>
                  <Input
                    id="new-type"
                    value={newContainer.type}
                    onChange={(e) => handleNewContainerChange(e, "type")}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="new-size" className="text-sm font-medium">
                    Size
                  </label>
                  <Input
                    id="new-size"
                    value={newContainer.size}
                    onChange={(e) => handleNewContainerChange(e, "size")}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="new-weight" className="text-sm font-medium">
                    Weight (kg)
                  </label>
                  <Input
                    id="new-weight"
                    type="number"
                    value={newContainer.weight}
                    onChange={(e) => handleNewContainerChange(e, "weight")}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleCreate} disabled={isCreating}>
                {isCreating ? 'Creating...' : 'Create Container'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs
        defaultValue="all"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid grid-cols-3 w-full sm:w-[400px]">
          <TabsTrigger value="all">All Containers</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Moves</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming (48h)</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="pt-4 rounded-lg">
          <div className="overflow-hidden rounded-lg">
            {/* All Containers Box */}
            <div
              className="max-h-[400px] w-full card-glass overflow-y-auto [&::-webkit-scrollbar]:w-2  [&::-webkit-scrollbar-track]:bg-[#D0D3FB]
  [&::-webkit-scrollbar-thumb]:bg-[#5865F2]
  dark:[&::-webkit-scrollbar-track]:bg-neutral-400
  dark:[&::-webkit-scrollbar-thumb]:bg-neutral-900"
            >
              <table className="data-grid">
                {/* ---------- Table Header ---------- */}
                <thead>
                  <tr>
                    {/* Rounded corners on the first and last headers */}
                    <th className="rounded-tl-lg">ID</th>
                    <th>Container Number</th>
                    <th>Type</th>
                    <th>Size</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Arrived</th>
                    <th className="w-24 text-center">Actions</th>
                  </tr>
                </thead>

                {/* ---------- Table Body ---------- */}
                <tbody>
                  {/* Loop through filteredContainers and render each row */}
                  {filteredContainers.map((container) => (
                    <tr key={container.id} className="animate-slide-up">
                      {/* ---- Column: ID ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          // If this row is being edited → show an Input
                          <Input
                            value={editContainer.id}
                            onChange={(e) => handleInputChange(e, "id")}
                            disabled // ID cannot be changed
                          />
                        ) : (
                          // Otherwise → just show the value
                          container.id
                        )}
                      </td>

                      {/* ---- Column: Container Number ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.container_number}
                            onChange={(e) => handleInputChange(e, "container_number")}
                          />
                        ) : (
                          container.container_number
                        )}
                      </td>

                      {/* ---- Column: Type ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.type}
                            onChange={(e) => handleInputChange(e, "type")}
                          />
                        ) : (
                          container.type
                        )}
                      </td>

                      {/* ---- Column: Size ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.size}
                            onChange={(e) => handleInputChange(e, "size")}
                          />
                        ) : (
                          container.size
                        )}
                      </td>

                      {/* ---- Column: Location ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.location}
                            onChange={(e) => handleInputChange(e, "location")}
                          />
                        ) : (
                          container.location
                        )}
                      </td>

                      {/* ---- Column: Status ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.status}
                            onChange={(e) => handleInputChange(e, "status")}
                          />
                        ) : (
                          // If not editing, show a badge with color-coded status
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              container.status === "arrived"
                                ? "bg-green-100 text-green-800"
                                : container.status === "in_transit"
                                ? "bg-blue-100 text-blue-800"
                                : container.status === "customs_hold"
                                ? "bg-yellow-100 text-yellow-800"
                                : container.status === "delivered"
                                ? "bg-purple-100 text-purple-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {container.status}
                          </span>
                        )}
                      </td>


                      {/* ---- Column: Arrived Date ---- */}
                      <td>
                        {container.arrived_at ? (
                          format(new Date(container.arrived_at), "PP")
                        ) : (
                          "-"
                        )}
                      </td>

                      {/* ---- Column: Actions ---- */}
                      <td className="text-right">
                        {editContainer?.id === container.id ? (
                          // If in edit mode → show Save button
                          <Button size="sm" onClick={handleSaveEdit}>
                            Save
                          </Button>
                        ) : (
                          // Otherwise → show dropdown menu with actions
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              {/* Schedule Move */}
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedContainer(container);
                                  setNewScheduledMove({
                                    ...newScheduledMove,
                                    from_location: container.location,
                                  });
                                  setIsScheduleMoveDialogOpen(true);
                                }}
                              >
                                <Clock className="mr-2 h-4 w-4" />
                                Schedule Move
                              </DropdownMenuItem>
                              {/* Edit row */}
                              <DropdownMenuItem
                                onClick={() => handleEdit(container)}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              {/* Delete row */}
                              <DropdownMenuItem
                                onClick={() => handleDelete(container.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </td>
                    </tr>
                  ))}

                  {/* ---- Empty State (when no containers match filter) ---- */}
                  {filteredContainers.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="text-center py-10 text-muted-foreground"
                      >
                        No containers found. Try adjusting your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="scheduled" className="pt-4 rounded-lg">
          <div className="overflow-hidden rounded-lg">
              <div className="max-h-[400px] w-[1182px] w-full card-glass overflow-y-auto [&::-webkit-scrollbar]:w-2  [&::-webkit-scrollbar-track]:bg-[#D0D3FB]
  [&::-webkit-scrollbar-thumb]:bg-[#5865F2]
  dark:[&::-webkit-scrollbar-track]:bg-neutral-400
  dark:[&::-webkit-scrollbar-thumb]:bg-neutral-900">
                <table className="data-grid">
              <thead>
                <tr>
                  <th className="rounded-tl-lg">Container</th>
                  <th>Scheduled Date</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Reason</th>
                  <th className="rounded-tr-lg w-24 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingMoves ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-muted-foreground"
                    >
                      Loading scheduled moves...
                    </td>
                  </tr>
                ) : scheduledMoves.filter(move => move.status === 'pending').map((move) => (
                  <tr key={move.id} className="animate-slide-up">
                    <td>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {move.container_number}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ID: {move.container_id}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center">
                        <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                        {format(new Date(move.scheduled_time), "PPP p")}
                      </div>
                    </td>
                    <td>{move.from_location}</td>
                    <td>{move.to_location}</td>
                    <td>{move.reason || '-'}</td>
                    <td>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2"
                          onClick={() => handleCompleteMove(move.id)}
                          disabled={isCompleting}
                        >
                          {isCompleting ? 'Completing...' : 'Complete'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-red-600 hover:text-red-700"
                          onClick={() => deleteMove(move.id)}
                          disabled={isDeletingMove}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                
                {!isLoadingMoves && scheduledMoves.filter(move => move.status === 'pending').length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-muted-foreground"
                    >
                      No pending scheduled moves found.
                    </td>
                  </tr>
                )}
              </tbody>
                </table>
              </div>
          </div>
        </TabsContent>

        <TabsContent value="upcoming" className="pt-4">
          <div className="overflow-hidden rounded-lg ">
            <div className="max-h-[400px] w-full card-glass overflow-y-auto [&::-webkit-scrollbar]:w-2  [&::-webkit-scrollbar-track]:bg-[#D0D3FB]
  [&::-webkit-scrollbar-thumb]:bg-[#5865F2]
  dark:[&::-webkit-scrollbar-track]:bg-neutral-400
  dark:[&::-webkit-scrollbar-thumb]:bg-neutral-900">
              <table className="data-grid">
              <thead>
                <tr>
                  <th className="rounded-tl-lg">Container</th>
                  <th>Scheduled Date</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Reason</th>
                  <th className="rounded-tr-lg w-24 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingUpcoming ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-muted-foreground"
                    >
                      Loading upcoming moves...
                    </td>
                  </tr>
                ) : upcomingMoves.map((move) => {
                  const scheduledDate = new Date(move.scheduled_time);
                  const hoursUntil = Math.round((scheduledDate.getTime() - new Date().getTime()) / (1000 * 60 * 60));
                  const isUrgent = hoursUntil <= 6;
                  
                  return (
                    <tr key={move.id} className={cn(
                      "animate-slide-up",
                      isUrgent && "bg-red-50 border-l-2 border-l-red-500"
                    )}>
                      <td>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {move.container_number}
                            </span>
                            {isUrgent && (
                              <span className="bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded-full">
                                Urgent
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            ID: {move.container_id}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="flex flex-col">
                          <div className="flex items-center text-sm">
                            <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                            {format(scheduledDate, "PPP p")}
                          </div>
                          <span className={cn(
                            "text-xs",
                            isUrgent ? "text-red-600 font-medium" : "text-muted-foreground"
                          )}>
                            {hoursUntil > 0 ? `in ${hoursUntil}h` : `${Math.abs(hoursUntil)}h overdue`}
                          </span>
                        </div>
                      </td>
                      <td>{move.from_location}</td>
                      <td>{move.to_location}</td>
                      <td>{move.reason || '-'}</td>
                      <td>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={isUrgent ? "default" : "outline"}
                            className="h-7 px-2"
                            onClick={() => handleCompleteMove(move.id)}
                            disabled={isCompleting}
                          >
                            {isCompleting ? 'Completing...' : 'Complete'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-red-600 hover:text-red-700"
                            onClick={() => deleteMove(move.id)}
                            disabled={isDeletingMove}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                
                {!isLoadingUpcoming && upcomingMoves.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-muted-foreground"
                    >
                      No upcoming moves in the next 48 hours.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            </div>
            
          </div>
        </TabsContent>
      </Tabs>

      <div className=" overflow-y-auto flex items-center">
        <History className="mr-2" />
        <h2 className="text-xl font-semibold">Container Movement History</h2>
      </div>
      {/* Container Movement History Box */}
      <div
        className="rounded-lg card-glass overflow-y-auto max-h-48 [&::-webkit-scrollbar]:w-2  [&::-webkit-scrollbar-track]:bg-[#D0D3FB]
  [&::-webkit-scrollbar-thumb]:bg-[#5865F2]
  dark:[&::-webkit-scrollbar-track]:bg-neutral-400
  dark:[&::-webkit-scrollbar-thumb]:bg-neutral-900"
      >
        
          <table
            className="data-grid rounded-lg"
          >
            <thead className="rounded-lg">
              <tr>
                <th className="">Container</th>
                <th>From</th>
                <th>To</th>
                <th>Date</th>
                <th className="">Reason</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingHistory ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-10 text-muted-foreground"
                  >
                    Loading movement history...
                  </td>
                </tr>
              ) : historyError ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-10 text-red-600"
                  >
                    Error loading movement history: {historyError.message}
                  </td>
                </tr>
              ) : filteredHistory.map((entry) => (
                <tr key={entry.id} className="animate-slide-up">
                  <td>
                    <div className="flex flex-col">
                      <span className="font-medium">{entry.container_number}</span>
                      <span className="text-xs text-muted-foreground">
                        ID: {entry.container_id}
                      </span>
                    </div>
                  </td>
                  <td>{entry.from_location || '-'}</td>
                  <td>{entry.to_location}</td>
                  <td>{format(new Date(entry.moved_at), "PPP")}</td>
                  <td>{entry.reason || '-'}</td>
                </tr>
              ))}

              {!isLoadingHistory && !historyError && filteredHistory.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-10 text-muted-foreground"
                  >
                    No movement history found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        
      </div>

      {/* Dialog for scheduling a move */}
      <Dialog
        open={isScheduleMoveDialogOpen}
        onOpenChange={setIsScheduleMoveDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Container Move</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {selectedContainer && (
              <div className="flex flex-col mb-2">
                <span className="text-sm text-muted-foreground">
                  Container: {selectedContainer.id}
                </span>
                <span className="font-medium">{selectedContainer.container_number}</span>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium">When</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn("w-full justify-start text-left font-normal")}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {newScheduledMove.date ? (
                      format(new Date(newScheduledMove.date), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={newScheduledMove.date}
                    onSelect={handleNewMoveDateChange}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="from-location" className="text-sm font-medium">
                  From Location
                </label>
                <Input
                  id="from-location"
                  value={newScheduledMove.from_location}
                  onChange={(e) => handleNewMoveChange(e, "from_location")}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="to-location" className="text-sm font-medium">
                  To Location
                </label>
                <Input
                  id="to-location"
                  value={newScheduledMove.to_location}
                  onChange={(e) => handleNewMoveChange(e, "to_location")}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="reason" className="text-sm font-medium">
                Reason
              </label>
              <Input
                id="reason"
                value={newScheduledMove.reason}
                onChange={(e) => handleNewMoveChange(e, "reason")}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleAddScheduledMove}>Schedule Move</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ContainerTable;
