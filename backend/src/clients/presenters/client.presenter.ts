import { Expose, Transform, plainToInstance } from 'class-transformer';

import type { ClientResponse } from '../../shared/contracts';
import { Client } from '../entities/client.entity';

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

  static toResponse(client: Client): ClientResponse {
    return plainToInstance(ClientPresenter, client, {
      excludeExtraneousValues: true,
    });
  }
}
