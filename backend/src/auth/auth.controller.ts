import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { Public } from './public.decorator';
import { Permission } from './permissions';
import { RequirePermissions } from './require-permissions.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(plainToInstance(RegisterDto, dto));
  }

  @Public()
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(plainToInstance(LoginDto, dto));
  }

  @Get('me')
  me(@Req() request: Request & { user: Record<string, unknown> }) {
    return request.user;
  }

  @Get('users')
  @RequirePermissions(Permission.ROLE_MANAGE)
  findUsers() {
    return this.auth.findUsers();
  }

  @Patch('users/:id/role')
  @RequirePermissions(Permission.ROLE_MANAGE)
  updateUserRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserRoleDto,
  ) {
    const roleDto = plainToInstance(UpdateUserRoleDto, dto);
    return this.auth.updateUserRole(id, roleDto.role);
  }
}
