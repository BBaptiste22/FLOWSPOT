
import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateQueueDto {
  @IsString()
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  establishmentName?: string | null;

  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;
}
