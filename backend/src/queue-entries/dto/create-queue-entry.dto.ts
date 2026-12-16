
import { IsUUID } from 'class-validator';

export class CreateQueueEntryDto {
  @IsUUID()
  clientId!: string;

  @IsUUID()
  queueId!: string;
}
