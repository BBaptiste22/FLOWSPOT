import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Client } from './entities/client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientsRepository: Repository<Client>,
  ) {}

  /** Crée un client à partir des données validées du DTO. */
  async create(dto: CreateClientDto): Promise<Client> {
    const client = this.clientsRepository.create({
      name: dto.name,
      phone: dto.phone ?? null,
      email: dto.email ?? null,
    });
    return this.clientsRepository.save(client);
  }

  /** Retourne tous les clients, du plus récent au plus ancien. */
  async findAll(): Promise<Client[]> {
    return this.clientsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  /** Recherche un client par son identifiant ou lève une exception 404. */
  async findOne(id: string): Promise<Client> {
    const client = await this.clientsRepository.findOne({ where: { id } });
    if (!client) throw new NotFoundException('Client introuvable');
    return client;
  }

  /** Met à jour les champs fournis pour un client existant. */
  async update(id: string, dto: UpdateClientDto): Promise<Client> {
    const client = await this.findOne(id);
    Object.assign(client, dto);
    return this.clientsRepository.save(client);
  }

  /** Supprime un client existant et ses inscriptions associées. */
  async remove(id: string): Promise<void> {
    const client = await this.findOne(id);
    await this.clientsRepository.remove(client);
  }
}
