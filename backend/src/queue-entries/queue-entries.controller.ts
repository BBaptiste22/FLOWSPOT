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
import { plainToInstance } from 'class-transformer';

import type { QueueEntryResponse } from '../shared/contracts';
import { CreateQueueEntryDto } from './dto/create-queue-entry.dto';
import { UpdateQueueEntryDto } from './dto/update-queue-entry.dto';
import { FindQueueEntriesDto } from './dto/find-queue-entries.dto';
import { QueueEntryPresenter } from './presenters/queue-entry.presenter';
import { QueueEntriesService } from './queue-entries.service';

@Controller('queue-entries')
export class QueueEntriesController {
  constructor(private readonly entriesService: QueueEntriesService) {}

  /** Inscrit un client puis transforme le ticket en réponse API. */
  @Post()
  async create(@Body() dto: CreateQueueEntryDto): Promise<QueueEntryResponse> {
    const entry = await this.entriesService.create(dto);
    return plainToInstance(QueueEntryPresenter, entry, { excludeExtraneousValues: true });
  }

  /** Retourne les tickets, éventuellement filtrés par file, sous forme de presenters. */
  @Get()
  async findAll(@Query() query: FindQueueEntriesDto): Promise<QueueEntryResponse[]> {
    const entries = await this.entriesService.findAll(query.queueId);
    return plainToInstance(QueueEntryPresenter, entries, { excludeExtraneousValues: true });
  }

  /** Met à jour le statut d'un ticket puis transforme le résultat pour l'API. */
  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQueueEntryDto,
  ): Promise<QueueEntryResponse> {
    const entry = await this.entriesService.update(id, dto);
    return plainToInstance(QueueEntryPresenter, entry, { excludeExtraneousValues: true });
  }

  /** Supprime le ticket identifié par UUID. */
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.entriesService.remove(id);
  }
}
