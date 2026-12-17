import { Expose, Transform } from 'class-transformer';

import type { QueueResponse } from '../../shared/contracts';

export class QueuePresenter implements QueueResponse {
  @Expose()
  id!: string;

  @Expose()
  name!: string;

  @Expose()
  establishmentName!: string | null;

  @Expose()
  isOpen!: boolean;

  @Expose()
  @Transform(({ value }) =>
    value instanceof Date ? value.toISOString() : value,
  )
  createdAt!: string;

  @Expose()
  @Transform(({ value }) =>
    value instanceof Date ? value.toISOString() : value,
  )
  updatedAt!: string;
}
