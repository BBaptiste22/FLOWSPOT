import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import type { QueueEntryResponse } from '../shared/contracts';
import { Client } from '../clients/entities/client.entity';
import { Queue } from '../queues/entities/queue.entity';
import { CreateQueueEntryDto } from './dto/create-queue-entry.dto';
import { UpdateQueueEntryDto } from './dto/update-queue-entry.dto';
import { QueueEntry, QueueEntryStatus } from './entities/queue-entry.entity';
import { QueueEntryPresenter } from './presenters/queue-entry.presenter';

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

  async create(dto: CreateQueueEntryDto): Promise<QueueEntryResponse> {
    const client = await this.clientsRepository.findOne({ where: { id: dto.clientId } });
    if (!client) throw new NotFoundException('Client introuvable');

    const queue = await this.queuesRepository.findOne({ where: { id: dto.queueId } });
    if (!queue) throw new NotFoundException('File introuvable');
    if (!queue.isOpen) throw new BadRequestException('Cette file est fermée');

    const existingEntry = await this.entriesRepository.findOne({
      where: {
        client: { id: dto.clientId },
        queue: { id: dto.queueId },
        status: QueueEntryStatus.WAITING,
      },
    });
    if (existingEntry) {
      throw new BadRequestException('Ce client est déjà en attente dans cette file');
    }

    const lastEntry = await this.entriesRepository.findOne({
      where: { queue: { id: queue.id } },
      order: { ticketNumber: 'DESC' },
    });

    const entry = this.entriesRepository.create({
      client,
      queue,
      ticketNumber: (lastEntry?.ticketNumber ?? 0) + 1,
      status: QueueEntryStatus.WAITING,
    });
    const savedEntry = await this.entriesRepository.save(entry);
    return QueueEntryPresenter.toResponse(savedEntry);
  }

  async findAll(queueId?: string): Promise<QueueEntryResponse[]> {
    const entries = await this.entriesRepository.find({
      where: queueId ? { queue: { id: queueId } } : {},
      relations: { client: true, queue: true },
      order: { arrivalTime: 'ASC' },
    });
    return entries.map((entry) => QueueEntryPresenter.toResponse(entry));
  }

  async update(id: string, dto: UpdateQueueEntryDto): Promise<QueueEntryResponse> {
    const entry = await this.entriesRepository.findOne({
      where: { id },
      relations: { client: true, queue: true },
    });
    if (!entry) throw new NotFoundException('Ticket introuvable');

    entry.status = dto.status;
    const updatedEntry = await this.entriesRepository.save(entry);
    return QueueEntryPresenter.toResponse(updatedEntry);
  }

  async remove(id: string): Promise<void> {
    const entry = await this.entriesRepository.findOne({ where: { id } });
    if (!entry) throw new NotFoundException('Ticket introuvable');
    await this.entriesRepository.remove(entry);
  }
}
