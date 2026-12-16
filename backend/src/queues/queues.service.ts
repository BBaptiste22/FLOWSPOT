import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import type { QueueResponse } from '../shared/contracts';
import { CreateQueueDto } from './dto/create-queue.dto';
import { UpdateQueueDto } from './dto/update-queue.dto';
import { Queue } from './entities/queue.entity';
import { QueuePresenter } from './presenters/queue.presenter';

@Injectable()
export class QueuesService {
  constructor(
    @InjectRepository(Queue)
    private readonly queuesRepository: Repository<Queue>,
  ) {}

  async create(dto: CreateQueueDto): Promise<QueueResponse> {
    const queue = this.queuesRepository.create({
      name: dto.name,
      establishmentName: dto.establishmentName ?? null,
      isOpen: dto.isOpen ?? true,
    });
    return QueuePresenter.toResponse(await this.queuesRepository.save(queue));
  }

  async findAll(): Promise<QueueResponse[]> {
    const queues = await this.queuesRepository.find({ order: { createdAt: 'DESC' } });
    return queues.map(QueuePresenter.toResponse);
  }

  async findOneEntity(id: string): Promise<Queue> {
    const queue = await this.queuesRepository.findOne({ where: { id } });
    if (!queue) throw new NotFoundException(`Queue ${id} not found`);
    return queue;
  }

  async findOne(id: string): Promise<QueueResponse> {
    return QueuePresenter.toResponse(await this.findOneEntity(id));
  }

  async update(id: string, dto: UpdateQueueDto): Promise<QueueResponse> {
    const queue = await this.findOneEntity(id);
    Object.assign(queue, dto);
    return QueuePresenter.toResponse(await this.queuesRepository.save(queue));
  }
}
