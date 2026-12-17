import { Expose, Transform } from 'class-transformer';

import type { ClientResponse } from '../../shared/contracts';

export class ClientPresenter implements ClientResponse {
  @Expose()
  id!: string;

  @Expose()
  name!: string;

  @Expose()
  phone!: string | null;

  @Expose()
  email!: string | null;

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
