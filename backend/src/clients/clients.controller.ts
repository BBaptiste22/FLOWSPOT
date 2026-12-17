import {
  Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { Permission } from '../auth/permissions';
import { RequirePermissions } from '../auth/require-permissions.decorator';

import type { ClientResponse } from '../shared/contracts';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { ClientPresenter } from './presenters/client.presenter';

@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Post()
  @RequirePermissions(Permission.CLIENT_WRITE)
  async create(@Body() dto: CreateClientDto): Promise<ClientResponse> {
    const client = await this.clientsService.create(dto);
    return plainToInstance(ClientPresenter, client, { excludeExtraneousValues: true });
  }

  @Get()
  @RequirePermissions(Permission.CLIENT_READ)
  async findAll(): Promise<ClientResponse[]> {
    const clients = await this.clientsService.findAll();
    return plainToInstance(ClientPresenter, clients, { excludeExtraneousValues: true });
  }

  @Get(':id')
  @RequirePermissions(Permission.CLIENT_READ)
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ClientResponse> {
    const client = await this.clientsService.findOne(id);
    return plainToInstance(ClientPresenter, client, { excludeExtraneousValues: true });
  }

  @Patch(':id')
  @RequirePermissions(Permission.CLIENT_WRITE)
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateClientDto): Promise<ClientResponse> {
    const client = await this.clientsService.update(id, dto);
    return plainToInstance(ClientPresenter, client, { excludeExtraneousValues: true });
  }

  @Delete(':id')
  @RequirePermissions(Permission.CLIENT_WRITE)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.clientsService.remove(id);
  }
}
