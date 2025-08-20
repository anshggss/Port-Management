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

interface Container {
  id: string;
  name: string;
  location: string;
  status: string;
  weight: string;
  destination: string;
  arrivedAt: Date | null;
  departedAt: Date | null;
  scheduledMoves: ScheduledMove[];
}

interface ScheduledMove {
  id: string;
  date: Date;
  fromLocation: string;
  toLocation: string;
  reason: string;
  completed: boolean;
}

interface ContainerHistory {
  id: string;
  containerId: string;
  containerName: string;
  fromLocation: string;
  toLocation: string;
  movedAt: Date;
  reason: string;
}

const initialContainers: Container[] = [
  {
    id: "C1024",
    name: "GTX-7700",
    location: "A12",
    status: "Ready",
    weight: "2500kg",
    destination: "Rotterdam",
    arrivedAt: new Date(2023, 11, 15),
    departedAt: null,
    scheduledMoves: [
      {
        id: "M1",
        date: new Date(Date.now() + 86400000), // Tomorrow
        fromLocation: "A12",
        toLocation: "B05",
        reason: "Preparing for shipment",
        completed: false,
      },
    ],
  },
  {
    id: "C3856",
    name: "MSC-V230",
    location: "B05",
    status: "Loading",
    weight: "3200kg",
    destination: "Singapore",
    arrivedAt: new Date(2023, 11, 10),
    departedAt: null,
    scheduledMoves: [],
  },
  {
    id: "C7291",
    name: "ONE-8532",
    location: "D14",
    status: "Blocked",
    weight: "1800kg",
    destination: "Hamburg",
    arrivedAt: new Date(2023, 10, 5),
    departedAt: null,
    scheduledMoves: [],
  },
  {
    id: "C5467",
    name: "CMA-2198",
    location: "C08",
    status: "Ready",
    weight: "4100kg",
    destination: "Dubai",
    arrivedAt: new Date(2023, 9, 20),
    departedAt: null,
    scheduledMoves: [],
  },
  {
    id: "C9023",
    name: "EVG-0349",
    location: "A01",
    status: "Offloading",
    weight: "2900kg",
    destination: "New York",
    arrivedAt: new Date(2023, 10, 25),
    departedAt: null,
    scheduledMoves: [],
  },
];

const initialHistory: ContainerHistory[] = [
  {
    id: "H1",
    containerId: "C1024",
    containerName: "GTX-7700",
    fromLocation: "D05",
    toLocation: "A12",
    movedAt: new Date(2023, 11, 20),
    reason: "Repositioning",
  },
  {
    id: "H2",
    containerId: "C3856",
    containerName: "MSC-V230",
    fromLocation: "A10",
    toLocation: "B05",
    movedAt: new Date(2023, 11, 18),
    reason: "Prep for loading",
  },
];

const ContainerTable: React.FC = () => {
  const [containers, setContainers] = useState<Container[]>(initialContainers);
  const [searchTerm, setSearchTerm] = useState("");
  const [editContainer, setEditContainer] = useState<Container | null>(null);
  const [newContainer, setNewContainer] = useState<Partial<Container>>({
    id: "",
    name: "",
    location: "",
    status: "Ready",
    weight: "",
    destination: "",
    arrivedAt: null,
    departedAt: null,
    scheduledMoves: [],
  });
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [containerHistory, setContainerHistory] =
    useState<ContainerHistory[]>(initialHistory);
  const [activeTab, setActiveTab] = useState("all");
  const [newScheduledMove, setNewScheduledMove] = useState<
    Partial<ScheduledMove>
  >({
    date: new Date(),
    fromLocation: "",
    toLocation: "",
    reason: "",
    completed: false,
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
    const matchesSearch = Object.values(container).some(
      (value) =>
        typeof value === "string" &&
        value.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Apply tab filtering
    if (activeTab === "all") {
      return matchesSearch;
    } else if (activeTab === "scheduled") {
      return (
        matchesSearch &&
        container.scheduledMoves.some((move) => !move.completed)
      );
    } else if (activeTab === "upcoming") {
      return (
        matchesSearch &&
        container.scheduledMoves.some(
          (move) =>
            !move.completed &&
            isFuture(move.date) &&
            move.date.getTime() < Date.now() + 86400000 * 2 // Next 2 days
        )
      );
    }

    return matchesSearch;
  });

  const handleCreate = () => {
    const id = `C${Math.floor(1000 + Math.random() * 9000)}`;
    const container = {
      ...newContainer,
      id,
      scheduledMoves: [],
    } as Container;

    setContainers([...containers, container]);
    setNewContainer({
      id: "",
      name: "",
      location: "",
      status: "Ready",
      weight: "",
      destination: "",
      arrivedAt: null,
      departedAt: null,
      scheduledMoves: [],
    });
    setIsCreateDialogOpen(false);
  };

  const handleEdit = (container: Container) => {
    setEditContainer(container);
  };

  const handleSaveEdit = () => {
    if (!editContainer) return;

    setContainers(
      containers.map((c) => (c.id === editContainer.id ? editContainer : c))
    );
    setEditContainer(null);
  };

  const handleDelete = (id: string) => {
    setContainers(containers.filter((c) => c.id !== id));
  };

  const handleCompleteMove = (containerId: string, moveId: string) => {
    setContainers(
      containers.map((container) => {
        if (container.id === containerId) {
          const move = container.scheduledMoves.find((m) => m.id === moveId);

          if (move) {
            // Add to history
            const historyEntry: ContainerHistory = {
              id: `H${Math.floor(1000 + Math.random() * 9000)}`,
              containerId: container.id,
              containerName: container.name,
              fromLocation: move.fromLocation,
              toLocation: move.toLocation,
              movedAt: new Date(),
              reason: move.reason,
            };

            setContainerHistory([...containerHistory, historyEntry]);

            // Update container location
            return {
              ...container,
              location: move.toLocation,
              scheduledMoves: container.scheduledMoves.map((m) =>
                m.id === moveId ? { ...m, completed: true } : m
              ),
            };
          }
        }
        return container;
      })
    );
  };

  const handleAddScheduledMove = () => {
    if (!selectedContainer) return;

    const newMove: ScheduledMove = {
      id: `M${Math.floor(1000 + Math.random() * 9000)}`,
      date: newScheduledMove.date || new Date(),
      fromLocation: newScheduledMove.fromLocation || selectedContainer.location,
      toLocation: newScheduledMove.toLocation || "",
      reason: newScheduledMove.reason || "",
      completed: false,
    };

    setContainers(
      containers.map((container) =>
        container.id === selectedContainer.id
          ? {
              ...container,
              scheduledMoves: [...container.scheduledMoves, newMove],
            }
          : container
      )
    );

    setNewScheduledMove({
      date: new Date(),
      fromLocation: "",
      toLocation: "",
      reason: "",
      completed: false,
    });

    setIsScheduleMoveDialogOpen(false);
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
      });
    }
  };

  const filteredHistory = containerHistory.filter(
    (entry) =>
      entry.containerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.containerId.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                  <label htmlFor="new-name" className="text-sm font-medium">
                    Name
                  </label>
                  <Input
                    id="new-name"
                    value={newContainer.name}
                    onChange={(e) => handleNewContainerChange(e, "name")}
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="new-weight" className="text-sm font-medium">
                    Weight
                  </label>
                  <Input
                    id="new-weight"
                    value={newContainer.weight}
                    onChange={(e) => handleNewContainerChange(e, "weight")}
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="new-destination"
                    className="text-sm font-medium"
                  >
                    Destination
                  </label>
                  <Input
                    id="new-destination"
                    value={newContainer.destination}
                    onChange={(e) => handleNewContainerChange(e, "destination")}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Arrival Date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !newContainer.arrivedAt && "text-muted-foreground"
                        )}
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {newContainer.arrivedAt ? (
                          format(newContainer.arrivedAt, "PPP")
                        ) : (
                          <span>Pick arrival date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={newContainer.arrivedAt || undefined}
                        onSelect={(date) =>
                          handleNewContainerDateChange(date, "arrivedAt")
                        }
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Departure Date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !newContainer.departedAt && "text-muted-foreground"
                        )}
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {newContainer.departedAt ? (
                          format(newContainer.departedAt, "PPP")
                        ) : (
                          <span>Pick departure date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={newContainer.departedAt || undefined}
                        onSelect={(date) =>
                          handleNewContainerDateChange(date, "departedAt")
                        }
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleCreate}>Create Container</Button>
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
                    <th>Name</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Weight</th>
                    <th>Destination</th>
                    <th>Arrived</th>
                    <th>Departed</th>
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

                      {/* ---- Column: Name ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.name}
                            onChange={(e) => handleInputChange(e, "name")}
                          />
                        ) : (
                          container.name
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
                              container.status === "Ready"
                                ? "bg-green-100 text-green-800"
                                : container.status === "Loading"
                                ? "bg-blue-100 text-blue-800"
                                : container.status === "Offloading"
                                ? "bg-purple-100 text-purple-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {container.status}
                          </span>
                        )}
                      </td>

                      {/* ---- Column: Weight ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.weight}
                            onChange={(e) => handleInputChange(e, "weight")}
                          />
                        ) : (
                          container.weight
                        )}
                      </td>

                      {/* ---- Column: Destination ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.destination}
                            onChange={(e) =>
                              handleInputChange(e, "destination")
                            }
                          />
                        ) : (
                          container.destination
                        )}
                      </td>

                      {/* ---- Column: Arrived Date ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          // If editing → show a popover calendar
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
                                size="sm"
                                className="w-[130px] justify-start font-normal"
                              >
                                <Calendar className="mr-2 h-4 w-4" />
                                {editContainer.arrivedAt ? (
                                  format(editContainer.arrivedAt, "PP") // formatted date
                                ) : (
                                  <span>Set date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-auto p-0"
                              align="start"
                            >
                              <CalendarComponent
                                mode="single"
                                selected={editContainer.arrivedAt || undefined}
                                onSelect={(date) =>
                                  handleDateChange(date, "arrivedAt")
                                }
                                initialFocus
                                className={cn("p-3 pointer-events-auto")}
                              />
                            </PopoverContent>
                          </Popover>
                        ) : // Otherwise show formatted date or "-"
                        container.arrivedAt ? (
                          format(container.arrivedAt, "PP")
                        ) : (
                          "-"
                        )}
                      </td>

                      {/* ---- Column: Departed Date ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
                                size="sm"
                                className="w-[130px] justify-start font-normal"
                              >
                                <Calendar className="mr-2 h-4 w-4" />
                                {editContainer.departedAt ? (
                                  format(editContainer.departedAt, "PP")
                                ) : (
                                  <span>Set date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-auto p-0"
                              align="start"
                            >
                              <CalendarComponent
                                mode="single"
                                selected={editContainer.departedAt || undefined}
                                onSelect={(date) =>
                                  handleDateChange(date, "departedAt")
                                }
                                initialFocus
                                className={cn("p-3 pointer-events-auto")}
                              />
                            </PopoverContent>
                          </Popover>
                        ) : container.departedAt ? (
                          format(container.departedAt, "PP")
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
                                    fromLocation: container.location,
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

                      {/* ---- Column: Name ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.name}
                            onChange={(e) => handleInputChange(e, "name")}
                          />
                        ) : (
                          container.name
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
                              container.status === "Ready"
                                ? "bg-green-100 text-green-800"
                                : container.status === "Loading"
                                ? "bg-blue-100 text-blue-800"
                                : container.status === "Offloading"
                                ? "bg-purple-100 text-purple-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {container.status}
                          </span>
                        )}
                      </td>

                      {/* ---- Column: Weight ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.weight}
                            onChange={(e) => handleInputChange(e, "weight")}
                          />
                        ) : (
                          container.weight
                        )}
                      </td>

                      {/* ---- Column: Destination ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Input
                            value={editContainer.destination}
                            onChange={(e) =>
                              handleInputChange(e, "destination")
                            }
                          />
                        ) : (
                          container.destination
                        )}
                      </td>

                      {/* ---- Column: Arrived Date ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          // If editing → show a popover calendar
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
                                size="sm"
                                className="w-[130px] justify-start font-normal"
                              >
                                <Calendar className="mr-2 h-4 w-4" />
                                {editContainer.arrivedAt ? (
                                  format(editContainer.arrivedAt, "PP") // formatted date
                                ) : (
                                  <span>Set date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-auto p-0"
                              align="start"
                            >
                              <CalendarComponent
                                mode="single"
                                selected={editContainer.arrivedAt || undefined}
                                onSelect={(date) =>
                                  handleDateChange(date, "arrivedAt")
                                }
                                initialFocus
                                className={cn("p-3 pointer-events-auto")}
                              />
                            </PopoverContent>
                          </Popover>
                        ) : // Otherwise show formatted date or "-"
                        container.arrivedAt ? (
                          format(container.arrivedAt, "PP")
                        ) : (
                          "-"
                        )}
                      </td>

                      {/* ---- Column: Departed Date ---- */}
                      <td>
                        {editContainer?.id === container.id ? (
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
                                size="sm"
                                className="w-[130px] justify-start font-normal"
                              >
                                <Calendar className="mr-2 h-4 w-4" />
                                {editContainer.departedAt ? (
                                  format(editContainer.departedAt, "PP")
                                ) : (
                                  <span>Set date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-auto p-0"
                              align="start"
                            >
                              <CalendarComponent
                                mode="single"
                                selected={editContainer.departedAt || undefined}
                                onSelect={(date) =>
                                  handleDateChange(date, "departedAt")
                                }
                                initialFocus
                                className={cn("p-3 pointer-events-auto")}
                              />
                            </PopoverContent>
                          </Popover>
                        ) : container.departedAt ? (
                          format(container.departedAt, "PP")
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
                                    fromLocation: container.location,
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
                        colSpan={9}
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
                {filteredContainers
                  .filter((container) =>
                    container.scheduledMoves.some((move) => !move.completed)
                  )
                  .flatMap((container) =>
                    container.scheduledMoves
                      .filter((move) => !move.completed)
                      .map((move) => (
                        <tr
                          key={`${container.id}-${move.id}`}
                          className="animate-slide-up"
                        >
                          <td>
                            <div className="flex flex-col">
                              <span className="font-medium">
                                {container.name}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {container.id}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className="flex items-center">
                              <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                              {format(move.date, "PPP")}
                            </div>
                          </td>
                          <td>{move.fromLocation}</td>
                          <td>{move.toLocation}</td>
                          <td>{move.reason}</td>
                          <td>
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full"
                              onClick={() =>
                                handleCompleteMove(container.id, move.id)
                              }
                            >
                              Complete
                            </Button>
                          </td>
                        </tr>
                      ))
                  )}

                {filteredContainers.filter((container) =>
                  container.scheduledMoves.some((move) => !move.completed)
                ).length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-muted-foreground"
                    >
                      No scheduled moves found.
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
                {filteredContainers
                  .filter((container) =>
                    container.scheduledMoves.some(
                      (move) =>
                        !move.completed &&
                        isFuture(move.date) &&
                        move.date.getTime() < Date.now() + 86400000 * 2 // Next 2 days
                    )
                  )
                  .flatMap((container) =>
                    container.scheduledMoves
                      .filter(
                        (move) =>
                          !move.completed &&
                          isFuture(move.date) &&
                          move.date.getTime() < Date.now() + 86400000 * 2
                      )
                      .map((move) => (
                        <tr
                          key={`${container.id}-${move.id}`}
                          className="animate-slide-up"
                        >
                          <td>
                            <div className="flex flex-col">
                              <span className="font-medium">
                                {container.name}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {container.id}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className="flex items-center">
                              <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                              {format(move.date, "PPP")}
                            </div>
                          </td>
                          <td>{move.fromLocation}</td>
                          <td>{move.toLocation}</td>
                          <td>{move.reason}</td>
                          <td>
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full"
                              onClick={() =>
                                handleCompleteMove(container.id, move.id)
                              }
                            >
                              Complete
                            </Button>
                          </td>
                        </tr>
                      ))
                  )}

                {filteredContainers.filter((container) =>
                  container.scheduledMoves.some(
                    (move) =>
                      !move.completed &&
                      isFuture(move.date) &&
                      move.date.getTime() < Date.now() + 86400000 * 2
                  )
                ).length === 0 && (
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
              {filteredHistory.map((entry) => (
                <tr key={entry.id} className="animate-slide-up">
                  <td>
                    <div className="flex flex-col">
                      <span className="font-medium">{entry.containerName}</span>
                      <span className="text-xs text-muted-foreground">
                        {entry.containerId}
                      </span>
                    </div>
                  </td>
                  <td>{entry.fromLocation}</td>
                  <td>{entry.toLocation}</td>
                  <td>{format(entry.movedAt, "PPP")}</td>
                  <td>{entry.reason}</td>
                </tr>
              ))}

              {filteredHistory.length === 0 && (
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
                <span className="font-medium">{selectedContainer.name}</span>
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
                      format(newScheduledMove.date, "PPP")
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
                  value={newScheduledMove.fromLocation}
                  onChange={(e) => handleNewMoveChange(e, "fromLocation")}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="to-location" className="text-sm font-medium">
                  To Location
                </label>
                <Input
                  id="to-location"
                  value={newScheduledMove.toLocation}
                  onChange={(e) => handleNewMoveChange(e, "toLocation")}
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
