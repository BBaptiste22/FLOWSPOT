
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { QueueEntry } from './entities/queue-entry.entity';
import { Client } from '../clients/entities/client.entity';
import { Queue } from '../queues/entities/queue.entity';

import { QueueEntriesController } from './queue-entries.controller';
import { QueueEntriesService } from './queue-entries.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([QueueEntry, Client, Queue]),
  ],
  controllers: [QueueEntriesController],
  providers: [QueueEntriesService],
  exports: [QueueEntriesService],
})
export class QueueEntriesModule {}
