import { IsEnum } from 'class-validator';
import { UserRole } from '../permissions';

export class UpdateUserRoleDto {
  @IsEnum(UserRole)
  role!: UserRole;
}
