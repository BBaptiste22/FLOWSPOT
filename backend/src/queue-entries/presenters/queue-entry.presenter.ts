import {
  Expose,
  Transform,
  Type,
} from 'class-transformer';

import type { QueueEntryResponse } from '../../shared/contracts';
import { ClientPresenter } from '../../clients/presenters/client.presenter';
import { QueuePresenter } from '../../queues/presenters/queue.presenter';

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
}
