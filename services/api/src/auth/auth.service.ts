import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email.toLowerCase().trim() },
      include: {
        memberships: {
          include: {
            restaurant: { select: { id: true, name: true } },
            branch: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account is currently disabled. Please contact support.');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Update lastLoginAt
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const roles = Array.from(new Set(user.memberships.map((m) => m.role)));
    const payload = { sub: user.id, email: user.email, roles };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET || 'ebiz_super_secret_jwt_key_2026',
      expiresIn: '1h',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'ebiz_super_secret_refresh_key_2026',
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        roles,
        memberships: user.memberships.map((m) => ({
          id: m.id,
          restaurantId: m.restaurantId,
          restaurantName: m.restaurant.name,
          branchId: m.branchId,
          branchName: m.branch ? m.branch.name : null,
          role: m.role,
        })),
      },
    };
  }

  async refreshToken(token: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_REFRESH_SECRET || 'ebiz_super_secret_refresh_key_2026',
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: { memberships: true },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User account no longer valid');
      }

      const roles = Array.from(new Set(user.memberships.map((m) => m.role)));
      const newPayload = { sub: user.id, email: user.email, roles };

      const accessToken = this.jwtService.sign(newPayload, {
        secret: process.env.JWT_SECRET || 'ebiz_super_secret_jwt_key_2026',
        expiresIn: '1h',
      });

      const refreshToken = this.jwtService.sign(newPayload, {
        secret: process.env.JWT_REFRESH_SECRET || 'ebiz_super_secret_refresh_key_2026',
        expiresIn: '7d',
      });

      return { accessToken, refreshToken };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          include: {
            restaurant: { select: { id: true, name: true } },
            branch: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const roles = Array.from(new Set(user.memberships.map((m) => m.role)));

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      roles,
      memberships: user.memberships.map((m) => ({
        id: m.id,
        restaurantId: m.restaurantId,
        restaurantName: m.restaurant.name,
        branchId: m.branchId,
        branchName: m.branch ? m.branch.name : null,
        role: m.role,
      })),
    };
  }
}
