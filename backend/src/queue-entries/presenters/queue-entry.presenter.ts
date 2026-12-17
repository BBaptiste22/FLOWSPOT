import {
  Expose,
  Transform,
  Type,
  plainToInstance,
} from 'class-transformer';

import type { QueueEntryResponse } from '../../shared/contracts';
import { ClientPresenter } from '../../clients/presenters/client.presenter';
import { QueuePresenter } from '../../queues/presenters/queue.presenter';
import { QueueEntry } from '../entities/queue-entry.entity';

export class QueueEntryPresenter implements QueueEntryResponse {
  @Expose()
  id!: string;

  @Expose()
  ticketNumber!: number;

  @Expose()
  status!: QueueEntryResponse['status'];

  @Expose()
  @Transform(({ value }) =>
    value instanceof Date ? value.toISOString() : value,
  )
  arrivalTime!: string;

  @Expose()
  @Transform(({ value }) =>
    value instanceof Date ? value.toISOString() : value,
  )
  updatedAt!: string;

  @Expose()
  @Type(() => ClientPresenter)
  client!: ClientPresenter;

  @Expose()
  @Type(() => QueuePresenter)
  queue!: QueuePresenter;

  static toResponse(entry: QueueEntry): QueueEntryResponse {
    return plainToInstance(QueueEntryPresenter, entry, {
      excludeExtraneousValues: true,
    });
  }
}
