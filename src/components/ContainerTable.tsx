
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Edit, PlusCircle, Search, MoreHorizontal } from "lucide-react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Container {
  id: string;
  name: string;
  location: string;
  status: string;
  weight: string;
  destination: string;
}

const initialContainers: Container[] = [
  { id: 'C1024', name: 'GTX-7700', location: 'A12', status: 'Ready', weight: '2500kg', destination: 'Rotterdam' },
  { id: 'C3856', name: 'MSC-V230', location: 'B05', status: 'Loading', weight: '3200kg', destination: 'Singapore' },
  { id: 'C7291', name: 'ONE-8532', location: 'D14', status: 'Blocked', weight: '1800kg', destination: 'Hamburg' },
  { id: 'C5467', name: 'CMA-2198', location: 'C08', status: 'Ready', weight: '4100kg', destination: 'Dubai' },
  { id: 'C9023', name: 'EVG-0349', location: 'A01', status: 'Offloading', weight: '2900kg', destination: 'New York' },
];

const ContainerTable: React.FC = () => {
  const [containers, setContainers] = useState<Container[]>(initialContainers);
  const [searchTerm, setSearchTerm] = useState('');
  const [editContainer, setEditContainer] = useState<Container | null>(null);
  const [newContainer, setNewContainer] = useState<Partial<Container>>({
    id: '',
    name: '',
    location: '',
    status: 'Ready',
    weight: '',
    destination: ''
  });
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  const filteredContainers = containers.filter(container => 
    Object.values(container).some(value => 
      value.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );
  
  const handleCreate = () => {
    const id = `C${Math.floor(1000 + Math.random() * 9000)}`;
    const container = { ...newContainer, id } as Container;
    setContainers([...containers, container]);
    setNewContainer({
      id: '',
      name: '',
      location: '',
      status: 'Ready',
      weight: '',
      destination: ''
    });
    setIsCreateDialogOpen(false);
  };
  
  const handleEdit = (container: Container) => {
    setEditContainer(container);
  };
  
  const handleSaveEdit = () => {
    if (!editContainer) return;
    
    setContainers(containers.map(c => 
      c.id === editContainer.id ? editContainer : c
    ));
    setEditContainer(null);
  };
  
  const handleDelete = (id: string) => {
    setContainers(containers.filter(c => c.id !== id));
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof Container) => {
    if (editContainer) {
      setEditContainer({
        ...editContainer,
        [field]: e.target.value
      });
    }
  };
  
  const handleNewContainerChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof Container) => {
    setNewContainer({
      ...newContainer,
      [field]: e.target.value
    });
  };
  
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
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Container</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="new-name" className="text-sm font-medium">Name</label>
                  <Input 
                    id="new-name" 
                    value={newContainer.name} 
                    onChange={(e) => handleNewContainerChange(e, 'name')} 
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="new-location" className="text-sm font-medium">Location</label>
                  <Input 
                    id="new-location" 
                    value={newContainer.location} 
                    onChange={(e) => handleNewContainerChange(e, 'location')} 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="new-weight" className="text-sm font-medium">Weight</label>
                  <Input 
                    id="new-weight" 
                    value={newContainer.weight} 
                    onChange={(e) => handleNewContainerChange(e, 'weight')} 
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="new-destination" className="text-sm font-medium">Destination</label>
                  <Input 
                    id="new-destination" 
                    value={newContainer.destination} 
                    onChange={(e) => handleNewContainerChange(e, 'destination')} 
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleCreate}>Create Container</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="data-grid-container shine-effect card-glass">
        <table className="data-grid">
          <thead>
            <tr>
              <th className="rounded-tl-lg">ID</th>
              <th>Name</th>
              <th>Location</th>
              <th>Status</th>
              <th>Weight</th>
              <th>Destination</th>
              <th className="rounded-tr-lg w-24 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredContainers.map(container => (
              <tr key={container.id} className="animate-slide-up">
                <td>
                  {editContainer?.id === container.id ? (
                    <Input 
                      value={editContainer.id} 
                      onChange={(e) => handleInputChange(e, 'id')}
                      disabled 
                    />
                  ) : (
                    container.id
                  )}
                </td>
                <td>
                  {editContainer?.id === container.id ? (
                    <Input 
                      value={editContainer.name} 
                      onChange={(e) => handleInputChange(e, 'name')} 
                    />
                  ) : (
                    container.name
                  )}
                </td>
                <td>
                  {editContainer?.id === container.id ? (
                    <Input 
                      value={editContainer.location} 
                      onChange={(e) => handleInputChange(e, 'location')} 
                    />
                  ) : (
                    container.location
                  )}
                </td>
                <td>
                  {editContainer?.id === container.id ? (
                    <Input 
                      value={editContainer.status} 
                      onChange={(e) => handleInputChange(e, 'status')} 
                    />
                  ) : (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      container.status === 'Ready' ? 'bg-green-100 text-green-800' :
                      container.status === 'Loading' ? 'bg-blue-100 text-blue-800' :
                      container.status === 'Offloading' ? 'bg-purple-100 text-purple-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {container.status}
                    </span>
                  )}
                </td>
                <td>
                  {editContainer?.id === container.id ? (
                    <Input 
                      value={editContainer.weight} 
                      onChange={(e) => handleInputChange(e, 'weight')} 
                    />
                  ) : (
                    container.weight
                  )}
                </td>
                <td>
                  {editContainer?.id === container.id ? (
                    <Input 
                      value={editContainer.destination} 
                      onChange={(e) => handleInputChange(e, 'destination')} 
                    />
                  ) : (
                    container.destination
                  )}
                </td>
                <td className="text-right">
                  {editContainer?.id === container.id ? (
                    <Button size="sm" onClick={handleSaveEdit}>Save</Button>
                  ) : (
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
                        <DropdownMenuItem onClick={() => handleEdit(container)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(container.id)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </td>
              </tr>
            ))}
            
            {filteredContainers.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-muted-foreground">
                  No containers found. Try adjusting your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContainerTable;
