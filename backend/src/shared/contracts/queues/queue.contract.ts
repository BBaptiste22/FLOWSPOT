export interface QueueResponse {
  id: string;
  name: string;
  establishmentName: string | null;
  isOpen: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateQueueInput =
  Pick<QueueResponse, 'name'> &
  Partial<Pick<QueueResponse, 'establishmentName' | 'isOpen'>>;

export type UpdateQueueInput = Partial<CreateQueueInput>;
export type QueuePreview = Pick<QueueResponse, 'id' | 'name' | 'isOpen'>;
