import { IsOptional, IsUUID } from 'class-validator';

export class FindQueueEntriesDto {
  @IsOptional()
  @IsUUID()
  queueId?: string;
}
