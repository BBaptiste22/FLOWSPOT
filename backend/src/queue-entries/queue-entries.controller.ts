import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { Permission } from '../auth/permissions';
import { RequirePermissions } from '../auth/require-permissions.decorator';
import type { QueueEntryResponse } from '../shared/contracts';
import { CreateQueueEntryDto } from './dto/create-queue-entry.dto';
import { UpdateQueueEntryDto } from './dto/update-queue-entry.dto';
import { FindQueueEntriesDto } from './dto/find-queue-entries.dto';
import { QueueEntryPresenter } from './presenters/queue-entry.presenter';
import { QueueEntriesService } from './queue-entries.service';

@Controller('queue-entries')
export class QueueEntriesController {
  constructor(private readonly entriesService: QueueEntriesService) {}

  @Post()
  @RequirePermissions(Permission.ENTRY_WRITE)
  async create(@Body() dto: CreateQueueEntryDto): Promise<QueueEntryResponse> {
    const entry = await this.entriesService.create(dto);
    return plainToInstance(QueueEntryPresenter, entry, { excludeExtraneousValues: true });
  }

  @Get()
  @RequirePermissions(Permission.ENTRY_READ)
  async findAll(@Query() query: FindQueueEntriesDto): Promise<QueueEntryResponse[]> {
    const entries = await this.entriesService.findAll(query.queueId);
    return plainToInstance(QueueEntryPresenter, entries, { excludeExtraneousValues: true });
  }

  @Patch(':id')
  @RequirePermissions(Permission.ENTRY_WRITE)
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateQueueEntryDto): Promise<QueueEntryResponse> {
    const entry = await this.entriesService.update(id, dto);
    return plainToInstance(QueueEntryPresenter, entry, { excludeExtraneousValues: true });
  }

  @Delete(':id')
  @RequirePermissions(Permission.ENTRY_WRITE)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.entriesService.remove(id);
  }
}
