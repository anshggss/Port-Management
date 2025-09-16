export interface Container {
  id?: number;
  container_number: string;
  status: 'arrived' | 'in_transit' | 'customs_hold' | 'delivered' | 'available';
  type: 'standard' | 'refrigerated' | 'hazardous' | 'oversized';
  size: '20ft' | '40ft' | '45ft';
  location: string;
  arrived_at?: Date;
  updated_at?: Date;
}