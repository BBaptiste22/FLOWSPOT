
import { ClientInterface } from '../../clients/types/client.types.interfaces';
import { QueueInterface } from '../../queues/types/queue.types.interface';

export interface QueueEntryInterface {
  id: string;
  ticketNumber: number;
  status: string;
  arrivalTime: Date;
  updatedAt: Date;
  client: ClientInterface;
  queue: QueueInterface;
}
