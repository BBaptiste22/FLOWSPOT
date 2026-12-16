import type { QueueResponse } from '../../shared/contracts';
import { Queue } from '../entities/queue.entity';

export class QueuePresenter {
  static toResponse(queue: Queue): QueueResponse {
    return {
      id: queue.id,
      name: queue.name,
      establishmentName: queue.establishmentName,
      isOpen: queue.isOpen,
      createdAt: queue.createdAt.toISOString(),
      updatedAt: queue.updatedAt.toISOString(),
    };
  }
}
