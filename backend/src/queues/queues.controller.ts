import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

import type { QueueResponse } from '../shared/contracts';
import { CreateQueueDto } from './dto/create-queue.dto';
import { UpdateQueueDto } from './dto/update-queue.dto';
import { QueuePresenter } from './presenters/queue.presenter';
import { QueuesService } from './queues.service';

@Controller('queues')
export class QueuesController {
  constructor(private readonly queuesService: QueuesService) {}

  /** Crée une file puis transforme l'entité en réponse API. */
  @Post()
  async create(@Body() dto: CreateQueueDto): Promise<QueueResponse> {
    const queue = await this.queuesService.create(dto);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }

  /** Retourne les files sous forme de presenters. */
  @Get()
  async findAll(): Promise<QueueResponse[]> {
    const queues = await this.queuesService.findAll();
    return plainToInstance(QueuePresenter, queues, { excludeExtraneousValues: true });
  }

  /** Retourne une file identifiée par UUID sous forme de presenter. */
  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<QueueResponse> {
    const queue = await this.queuesService.findOne(id);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }

  /** Met à jour une file puis transforme le résultat pour l'API. */
  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQueueDto,
  ): Promise<QueueResponse> {
    const queue = await this.queuesService.update(id, dto);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }
}
