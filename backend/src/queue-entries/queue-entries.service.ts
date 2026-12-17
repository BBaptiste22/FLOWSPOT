import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { Client } from '../clients/entities/client.entity';
import { Queue } from '../queues/entities/queue.entity';
import { CreateQueueEntryDto } from './dto/create-queue-entry.dto';
import { UpdateQueueEntryDto } from './dto/update-queue-entry.dto';
import { QueueEntry, QueueEntryStatus } from './entities/queue-entry.entity';

@Injectable()
export class QueueEntriesService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Inscrit un client dans une file ouverte et attribue le prochain numéro.
   * Le verrou pessimiste sur la file sérialise les inscriptions concurrentes.
   */
  async create(dto: CreateQueueEntryDto): Promise<QueueEntry> {
    return this.dataSource.transaction(async (manager) => {
      const queuesRepository = manager.getRepository(Queue);
      const clientsRepository = manager.getRepository(Client);
      const entriesRepository = manager.getRepository(QueueEntry);

      // Verrouille la ligne de la file jusqu'à la fin de la transaction.
      // Deux inscriptions dans la même file ne peuvent donc pas calculer
      // simultanément le même prochain numéro.
      const queue = await queuesRepository.findOne({
        where: { id: dto.queueId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!queue) throw new NotFoundException('File introuvable');
      if (!queue.isOpen) throw new BadRequestException('Cette file est fermée');

      const client = await clientsRepository.findOne({
        where: { id: dto.clientId },
      });
      if (!client) throw new NotFoundException('Client introuvable');

      const existingEntry = await entriesRepository.findOne({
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

      const lastEntry = await entriesRepository.findOne({
        where: { queue: { id: queue.id } },
        order: { ticketNumber: 'DESC' },
      });

      const entry = entriesRepository.create({
        client,
        queue,
        ticketNumber: (lastEntry?.ticketNumber ?? 0) + 1,
        status: QueueEntryStatus.WAITING,
      });

      return entriesRepository.save(entry);
    });
  }

  /** Retourne les tickets, éventuellement filtrés par identifiant de file. */
  async findAll(queueId?: string): Promise<QueueEntry[]> {
    return this.dataSource.getRepository(QueueEntry).find({
      where: queueId ? { queue: { id: queueId } } : {},
      relations: { client: true, queue: true },
      order: { arrivalTime: 'ASC' },
    });
  }

  /** Modifie le statut d'un ticket existant. */
  async update(id: string, dto: UpdateQueueEntryDto): Promise<QueueEntry> {
    const entriesRepository = this.dataSource.getRepository(QueueEntry);
    const entry = await entriesRepository.findOne({
      where: { id },
      relations: { client: true, queue: true },
    });
    if (!entry) throw new NotFoundException('Ticket introuvable');

    entry.status = dto.status;
    return entriesRepository.save(entry);
  }

  /** Supprime un ticket existant. */
  async remove(id: string): Promise<void> {
    const entriesRepository = this.dataSource.getRepository(QueueEntry);
    const entry = await entriesRepository.findOne({ where: { id } });
    if (!entry) throw new NotFoundException('Ticket introuvable');
    await entriesRepository.remove(entry);
  }
}
