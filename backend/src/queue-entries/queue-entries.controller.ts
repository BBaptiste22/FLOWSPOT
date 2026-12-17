import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import type { QueueEntryResponse } from '../shared/contracts';
import { CreateQueueEntryDto } from './dto/create-queue-entry.dto';
import { UpdateQueueEntryDto } from './dto/update-queue-entry.dto';
import { FindQueueEntriesDto } from './dto/find-queue-entries.dto';
import { QueueEntriesService } from './queue-entries.service';

@Controller('queue-entries')
export class QueueEntriesController {
  constructor(private readonly entriesService: QueueEntriesService) {}

  @Post()
  create(@Body() dto: CreateQueueEntryDto): Promise<QueueEntryResponse> {
    return this.entriesService.create(dto);
  }

  @Get()
  findAll(@Query() query: FindQueueEntriesDto): Promise<QueueEntryResponse[]> {
    return this.entriesService.findAll(query.queueId);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQueueEntryDto,
  ): Promise<QueueEntryResponse> {
    return this.entriesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.entriesService.remove(id);
  }
}
