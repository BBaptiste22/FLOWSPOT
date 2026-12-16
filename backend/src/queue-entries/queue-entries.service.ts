
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { QueueEntry, QueueEntryStatus } from './entities/queue-entry.entity';
import { CreateQueueEntryDto } from './dto/create-queue-entry.dto';
import { UpdateQueueEntryDto } from './dto/update-queue-entry.dto';
import { Client } from '../clients/entities/client.entity';
import { Queue } from '../queues/entities/queue.entity';

@Injectable()
export class QueueEntriesService {
  constructor(
    @InjectRepository(QueueEntry)
    private readonly entriesRepository: Repository<QueueEntry>,

    @InjectRepository(Client)
    private readonly clientsRepository: Repository<Client>,

    @InjectRepository(Queue)
    private readonly queuesRepository: Repository<Queue>,
  ) {}

  async create(dto: CreateQueueEntryDto): Promise<QueueEntry> {
    const client = await this.clientsRepository.findOne({
      where: { id: dto.clientId },
    });

    if (!client) {
      throw new NotFoundException('Client introuvable');
    }

    const queue = await this.queuesRepository.findOne({
      where: { id: dto.queueId },
    });

    if (!queue) {
      throw new NotFoundException('File introuvable');
    }

    if (!queue.isOpen) {
      throw new BadRequestException('Cette file est fermée');
    }

    // Empêche une double inscription dans la même file.
    const existingEntry = await this.entriesRepository.findOne({
      where: {
        client: { id: dto.clientId },
        queue: { id: dto.queueId },
        status: QueueEntryStatus.WAITING,
      },
    });

    if (existingEntry) {
      throw new BadRequestException(
        'Ce client est déjà en attente dans cette file',
      );
    }

    // Attribue le prochain numéro de ticket.
    const lastEntry = await this.entriesRepository.findOne({
      where: { queue: { id: queue.id } },
      order: { ticketNumber: 'DESC' },
    });

    const nextTicket = (lastEntry?.ticketNumber ?? 0) + 1;

    const entry = this.entriesRepository.create({
      client,
      queue,
      ticketNumber: nextTicket,
      status: QueueEntryStatus.WAITING,
    });

    return this.entriesRepository.save(entry);
  }

  async findAll(queueId?: string): Promise<QueueEntry[]> {
    return this.entriesRepository.find({
      where: queueId ? { queue: { id: queueId } } : {},
      relations: {
        client: true,
        queue: true,
      },
      order: {
        arrivalTime: 'ASC',
      },
    });
  }

  async update(
    id: string,
    dto: UpdateQueueEntryDto,
  ): Promise<QueueEntry> {
    const entry = await this.entriesRepository.findOne({
      where: { id },
      relations: {
        client: true,
        queue: true,
      },
    });

    if (!entry) {
      throw new NotFoundException('Ticket introuvable');
    }

    entry.status = dto.status;

    return this.entriesRepository.save(entry);
  }

  async remove(id: string): Promise<void> {
    const entry = await this.entriesRepository.findOne({
      where: { id },
    });

    if (!entry) {
      throw new NotFoundException('Ticket introuvable');
    }

    await this.entriesRepository.remove(entry);
  }
}
