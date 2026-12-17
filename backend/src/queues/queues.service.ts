import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateQueueDto } from './dto/create-queue.dto';
import { UpdateQueueDto } from './dto/update-queue.dto';
import { Queue } from './entities/queue.entity';

@Injectable()
export class QueuesService {
  constructor(
    @InjectRepository(Queue)
    private readonly queuesRepository: Repository<Queue>,
  ) {}

  /** Crée une file d'attente avec les valeurs par défaut nécessaires. */
  async create(dto: CreateQueueDto): Promise<Queue> {
    const queue = this.queuesRepository.create({
      name: dto.name,
      establishmentName: dto.establishmentName ?? null,
      isOpen: dto.isOpen ?? true,
    });
    return this.queuesRepository.save(queue);
  }

  /** Retourne les files d'attente triées par date de création décroissante. */
  async findAll(): Promise<Queue[]> {
    return this.queuesRepository.find({ order: { createdAt: 'DESC' } });
  }

  /** Récupère une entité file par UUID ou lève une exception 404. */
  async findOneEntity(id: string): Promise<Queue> {
    const queue = await this.queuesRepository.findOne({ where: { id } });
    if (!queue) throw new NotFoundException(`Queue ${id} not found`);
    return queue;
  }

  /** Retourne une file d'attente à partir de son UUID. */
  async findOne(id: string): Promise<Queue> {
    return this.findOneEntity(id);
  }

  /** Modifie uniquement l'état ouvert/fermé d'une file d'attente. */
  async updateStatus(id: string, isOpen: boolean): Promise<Queue> {
    const queue = await this.findOneEntity(id);
    queue.isOpen = isOpen;
    return this.queuesRepository.save(queue);
  }

  /** Met à jour une file existante avec les champs transmis. */
  async update(id: string, dto: UpdateQueueDto): Promise<Queue> {
    const queue = await this.findOneEntity(id);
    Object.assign(queue, dto);
    return this.queuesRepository.save(queue);
  }
}
