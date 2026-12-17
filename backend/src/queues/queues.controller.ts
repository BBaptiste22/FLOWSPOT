import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import type { QueueResponse } from '../shared/contracts';
import { CreateQueueDto } from './dto/create-queue.dto';
import { UpdateQueueDto } from './dto/update-queue.dto';
import { UpdateQueueStatusDto } from './dto/update-queue-status.dto';
import { QueuePresenter } from './presenters/queue.presenter';
import { QueuesService } from './queues.service';

@Controller('queues')
export class QueuesController {
  constructor(private readonly queuesService: QueuesService) {}

  @Post()
  async create(@Body() dto: CreateQueueDto): Promise<QueueResponse> {
    const queue = await this.queuesService.create(dto);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }

  @Get()
  async findAll(): Promise<QueueResponse[]> {
    const queues = await this.queuesService.findAll();
    return plainToInstance(QueuePresenter, queues, { excludeExtraneousValues: true });
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<QueueResponse> {
    const queue = await this.queuesService.findOne(id);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQueueStatusDto,
  ): Promise<QueueResponse> {
    const statusDto = plainToInstance(UpdateQueueStatusDto, dto);
    const queue = await this.queuesService.updateStatus(id, statusDto.isOpen);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }

  @Patch(':id')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateQueueDto): Promise<QueueResponse> {
    const queue = await this.queuesService.update(id, dto);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }
}
