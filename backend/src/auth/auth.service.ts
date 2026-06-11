import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(data: any) {
    const { email, phone, name, password, role } = data;

    // Check if user already exists
    const existingEmail = await this.prisma.user.findUnique({ where: { email } });
    if (existingEmail) {
      throw new BadRequestException('User with this email already exists');
    }

    if (phone) {
      const existingPhone = await this.prisma.user.findUnique({ where: { phone } });
      if (existingPhone) {
        throw new BadRequestException('User with this phone number already exists');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        phone,
        name,
        password: hashedPassword,
        role: role || 'CUSTOMER',
      },
    });

    // If partner, create partner profile
    if (user.role === 'PARTNER') {
      await this.prisma.partnerProfile.create({
        data: {
          partnerId: user.id,
          isActive: false,
          isAvailable: true,
          latitude: 12.9716, // Default mock locations (Bangalore coords for example)
          longitude: 77.5946,
          equipmentStatus: JSON.stringify({
            pressureWasher: 'OK',
            vacuumCleaner: 'OK',
            shampooStock: 'GOOD',
            microfiberCloth: 'OK',
          }),
        },
      });
    }

    // Generate token
    const token = this.generateToken(user);

    // Remove password from response
    const { password: _, ...result } = user;
    return { user: result, token };
  }

  async login(data: any) {
    const { email, password } = data;

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.generateToken(user);

    const { password: _, ...result } = user;
    return { user: result, token };
  }

  private generateToken(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return this.jwtService.sign(payload);
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const { password: _, ...result } = user;
    return result;
  }
}
