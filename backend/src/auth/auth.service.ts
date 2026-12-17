import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ROLE_PERMISSIONS, UserRole } from './permissions';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    if (await this.users.findOne({ where: { email } })) {
      throw new ConflictException('Cette adresse e-mail est déjà utilisée.');
    }

    const isConfiguredAdmin = email === this.config.get<string>('ADMIN_EMAIL', '').trim().toLowerCase();
    const role = isConfiguredAdmin ? UserRole.ADMIN : UserRole.EMPLOYEE;
    const user = this.users.create({
      name: dto.name.trim(),
      email,
      passwordHash: await bcrypt.hash(dto.password, 12),
      role,
      permissionMask: ROLE_PERMISSIONS[role],
    });
    const saved = await this.users.save(user);
    return this.createSession(saved);
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.users.createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();

    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Adresse e-mail ou mot de passe incorrect.');
    }

    // Permet de promouvoir un compte existant via ADMIN_EMAIL dans le fichier .env.
    if (email === this.config.get<string>('ADMIN_EMAIL', '').trim().toLowerCase()
      && user.role !== UserRole.ADMIN) {
      user.role = UserRole.ADMIN;
      user.permissionMask = ROLE_PERMISSIONS[UserRole.ADMIN];
      await this.users.save(user);
    }
    return this.createSession(user);
  }

  async findUsers() {
    const users = await this.users.find({ order: { createdAt: 'ASC' } });
    return users.map(({ id, name, email, role, permissionMask, createdAt }) => ({
      id, name, email, role, permissionMask, createdAt,
    }));
  }

  async updateUserRole(id: string, role: UserRole) {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Utilisateur introuvable.');
    user.role = role;
    user.permissionMask = ROLE_PERMISSIONS[role];
    const saved = await this.users.save(user);
    return {
      id: saved.id,
      name: saved.name,
      email: saved.email,
      role: saved.role,
      permissionMask: saved.permissionMask,
    };
  }

  private async createSession(user: User) {
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, email: user.email, name: user.name },
      { expiresIn: Number(this.config.get<string>('JWT_EXPIRES_IN_SECONDS', '28800')) },
    );
    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissionMask: user.permissionMask,
      },
    };
  }
}
