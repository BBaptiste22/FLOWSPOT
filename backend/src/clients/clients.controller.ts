import {
  Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

import type { ClientResponse } from '../shared/contracts';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { ClientPresenter } from './presenters/client.presenter';

@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  /** Crée un client puis transforme l'entité en réponse API. */
  @Post()
  async create(@Body() dto: CreateClientDto): Promise<ClientResponse> {
    const client = await this.clientsService.create(dto);
    return plainToInstance(ClientPresenter, client, { excludeExtraneousValues: true });
  }

  /** Retourne la liste des clients sous forme de presenters. */
  @Get()
  async findAll(): Promise<ClientResponse[]> {
    const clients = await this.clientsService.findAll();
    return plainToInstance(ClientPresenter, clients, { excludeExtraneousValues: true });
  }

  /** Retourne un client identifié par UUID sous forme de presenter. */
  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ClientResponse> {
    const client = await this.clientsService.findOne(id);
    return plainToInstance(ClientPresenter, client, { excludeExtraneousValues: true });
  }

  /** Met à jour un client puis transforme le résultat pour l'API. */
  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateClientDto,
  ): Promise<ClientResponse> {
    const client = await this.clientsService.update(id, dto);
    return plainToInstance(ClientPresenter, client, { excludeExtraneousValues: true });
  }

  /** Supprime le client identifié par UUID. */
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.clientsService.remove(id);
  }
}
