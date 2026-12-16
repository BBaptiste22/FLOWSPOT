
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateQueueDto } from './dto/create-queue.dto';
import { UpdateQueueDto } from './dto/update-queue.dto';
import { Queue } from './entities/queue.entity';
import { QueueInterface } from './interfaces/queue.interface';

@Injectable()
export class QueuesService {
  constructor(
    @InjectRepository(Queue)
    private readonly queuesRepository: Repository<Queue>,
  ) {}

  async create(dto: CreateQueueDto): Promise<QueueInterface> {
    const queue = this.queuesRepository.create({
      name: dto.name,
      establishmentName: dto.establishmentName ?? null,
      isOpen: dto.isOpen ?? true,
    });

    return this.queuesRepository.save(queue);
  }

  async findAll(): Promise<QueueInterface[]> {
    return this.queuesRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<QueueInterface> {
    const queue = await this.queuesRepository.findOne({
      where: { id },
    });

    if (!queue) {
      throw new NotFoundException(`Queue ${id} not found`);
    }

    return queue;
  }

  async update(
    id: string,
    dto: UpdateQueueDto,
  ): Promise<QueueInterface> {
    const queue = await this.findOne(id);

    Object.assign(queue, dto);

    return this.queuesRepository.save(queue);
  }
}
