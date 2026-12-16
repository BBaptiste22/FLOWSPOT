import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import type { ClientResponse } from '../shared/contracts';
import { ClientPresenter } from './presenters/client.presenter';
import { Client } from './entities/client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientsRepository: Repository<Client>,
  ) {}

  async create(dto: CreateClientDto): Promise<ClientResponse> {
    const client = this.clientsRepository.create({
      name: dto.name,
      phone: dto.phone ?? null,
      email: dto.email ?? null,
    });
    const savedClient = await this.clientsRepository.save(client);
    return ClientPresenter.toResponse(savedClient);
  }

  async findAll(): Promise<ClientResponse[]> {
    const clients = await this.clientsRepository.find({
      order: { createdAt: 'DESC' },
    });
    return clients.map(ClientPresenter.toResponse);
  }

  async findOne(id: string): Promise<Client> {
    const client = await this.clientsRepository.findOne({ where: { id } });
    if (!client) throw new NotFoundException('Client introuvable');
    return client;
  }

  async findOneResponse(id: string): Promise<ClientResponse> {
    return ClientPresenter.toResponse(await this.findOne(id));
  }

  async update(id: string, dto: UpdateClientDto): Promise<ClientResponse> {
    const client = await this.findOne(id);
    Object.assign(client, dto);
    const savedClient = await this.clientsRepository.save(client);
    return ClientPresenter.toResponse(savedClient);
  }

  async remove(id: string): Promise<void> {
    const client = await this.findOne(id);
    await this.clientsRepository.remove(client);
  }
}
