
import { IsEnum } from 'class-validator';

import { QueueEntryStatus } from '../entities/queue-entry.entity';

export class UpdateQueueEntryDto {
  @IsEnum(QueueEntryStatus)
  status!: QueueEntryStatus;
}
