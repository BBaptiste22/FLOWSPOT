import type { ClientResponse } from '../../shared/contracts';
import { Client } from '../entities/client.entity';

export class ClientPresenter {
  static toResponse(client: Client): ClientResponse {
    return {
      id: client.id,
      name: client.name,
      phone: client.phone,
      email: client.email,
      createdAt: client.createdAt.toISOString(),
      updatedAt: client.updatedAt.toISOString(),
    };
  }
}
