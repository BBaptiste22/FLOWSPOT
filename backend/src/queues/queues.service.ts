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

  async create(dto: CreateQueueDto): Promise<Queue> {
    const queue = this.queuesRepository.create({
      name: dto.name,
      establishmentName: dto.establishmentName ?? null,
      isOpen: dto.isOpen ?? true,
    });
    return this.queuesRepository.save(queue);
  }

  async findAll(): Promise<Queue[]> {
    return this.queuesRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOneEntity(id: string): Promise<Queue> {
    const queue = await this.queuesRepository.findOne({ where: { id } });
    if (!queue) throw new NotFoundException(`Queue ${id} not found`);
    return queue;
  }

  async findOne(id: string): Promise<Queue> {
    return this.findOneEntity(id);
  }

  async update(id: string, dto: UpdateQueueDto): Promise<Queue> {
    const queue = await this.findOneEntity(id);
    Object.assign(queue, dto);
    return this.queuesRepository.save(queue);
  }
}
