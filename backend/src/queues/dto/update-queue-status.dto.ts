import { IsBoolean } from 'class-validator';

export class UpdateQueueStatusDto {
  @IsBoolean()
  isOpen!: boolean;
}
