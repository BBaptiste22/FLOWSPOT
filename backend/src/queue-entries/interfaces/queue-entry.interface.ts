
import { ClientInterface } from '../../clients/interfaces/client.interface';
import { QueueInterface } from '../../queues/interfaces/queue.interface';

export interface QueueEntryInterface {
  id: string;
  ticketNumber: number;
  status: string;
  arrivalTime: Date;
  updatedAt: Date;
  client: ClientInterface;
  queue: QueueInterface;
}
