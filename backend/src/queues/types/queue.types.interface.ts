
export interface QueueInterface {
  id: string;
  name: string;
  establishmentName: string | null;
  isOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}
