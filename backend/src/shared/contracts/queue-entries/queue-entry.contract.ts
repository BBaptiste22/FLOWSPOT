import type { ClientResponse } from '../clients/client.contract';
import type { QueueResponse } from '../queues/queue.contract';

export type QueueEntryStatus = 'En attente' | 'En cours' | 'Terminé';

export interface QueueEntryResponse {
  id: string;
  ticketNumber: number;
  status: QueueEntryStatus;
  arrivalTime: string;
  updatedAt: string;
  client: ClientResponse;
  queue: QueueResponse;
}

export interface CreateQueueEntryInput {
  clientId: string;
  queueId: string;
}

export interface UpdateQueueEntryInput {
  status: QueueEntryStatus;
}
