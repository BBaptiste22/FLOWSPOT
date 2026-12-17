import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { Permission } from '../auth/permissions';
import { RequirePermissions } from '../auth/require-permissions.decorator';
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
  @RequirePermissions(Permission.QUEUE_WRITE)
  async create(@Body() dto: CreateQueueDto): Promise<QueueResponse> {
    const queue = await this.queuesService.create(dto);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }

  @Get()
  @RequirePermissions(Permission.QUEUE_READ)
  async findAll(): Promise<QueueResponse[]> {
    const queues = await this.queuesService.findAll();
    return plainToInstance(QueuePresenter, queues, { excludeExtraneousValues: true });
  }

  @Get(':id')
  @RequirePermissions(Permission.QUEUE_READ)
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<QueueResponse> {
    const queue = await this.queuesService.findOne(id);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }

  @Patch(':id/status')
  @RequirePermissions(Permission.QUEUE_WRITE)
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQueueStatusDto,
  ): Promise<QueueResponse> {
    const statusDto = plainToInstance(UpdateQueueStatusDto, dto);
    const queue = await this.queuesService.updateStatus(id, statusDto.isOpen);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }

  @Patch(':id')
  @RequirePermissions(Permission.QUEUE_WRITE)
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateQueueDto): Promise<QueueResponse> {
    const queue = await this.queuesService.update(id, dto);
    return plainToInstance(QueuePresenter, queue, { excludeExtraneousValues: true });
  }
}
