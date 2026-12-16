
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

import { QueueEntriesService } from './queue-entries.service';
import { CreateQueueEntryDto } from './dto/create-queue-entry.dto';
import { UpdateQueueEntryDto } from './dto/update-queue-entry.dto';

@Controller('queue-entries')
export class QueueEntriesController {
  constructor(
    private readonly entriesService: QueueEntriesService,
  ) {}

  @Post()
  create(@Body() dto: CreateQueueEntryDto) {
    return this.entriesService.create(dto);
  }

  @Get()
  findAll(@Query('queueId') queueId?: string) {
    return this.entriesService.findAll(queueId);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQueueEntryDto,
  ) {
    return this.entriesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.entriesService.remove(id);
  }
}
