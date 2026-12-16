import type { QueueEntryResponse } from '../../shared/contracts';
import { ClientPresenter } from '../../clients/presenters/client.presenter';
import { QueuePresenter } from '../../queues/presenters/queue.presenter';
import { QueueEntry } from '../entities/queue-entry.entity';

export class QueueEntryPresenter {
  static toResponse(entry: QueueEntry): QueueEntryResponse {
    return {
      id: entry.id,
      ticketNumber: entry.ticketNumber,
      status: entry.status,
      arrivalTime: entry.arrivalTime.toISOString(),
      updatedAt: entry.updatedAt.toISOString(),
      client: ClientPresenter.toResponse(entry.client),
      queue: QueuePresenter.toResponse(entry.queue),
    };
  }
}
