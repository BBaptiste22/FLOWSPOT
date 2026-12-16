export interface ClientResponse {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CreateClientInput =
  Pick<ClientResponse, 'name'> &
  Partial<Pick<ClientResponse, 'phone' | 'email'>>;

export type UpdateClientInput = Partial<CreateClientInput>;
export type ClientPreview = Pick<ClientResponse, 'id' | 'name'>;
