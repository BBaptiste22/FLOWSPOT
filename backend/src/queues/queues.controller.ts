
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';

import { CreateQueueDto } from './dto/create-queue.dto';
import { UpdateQueueDto } from './dto/update-queue.dto';
import { QueuesService } from './queues.service';
import { QueueInterface } from './interfaces/queue.interface';

@Controller('queues')
export class QueuesController {
  constructor(
    private readonly queuesService: QueuesService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateQueueDto,
  ): Promise<QueueInterface> {
    return this.queuesService.create(dto);
  }

  @Get()
  findAll(): Promise<QueueInterface[]> {
    return this.queuesService.findAll();
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<QueueInterface> {
    return this.queuesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQueueDto,
  ): Promise<QueueInterface> {
    return this.queuesService.update(id, dto);
  }
}
