
import {
    Injectable,
    BadRequestException,
    ConflictException,
    UnauthorizedException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { Admin } from './schema/admin-schemas.js';
import { CreateAdminDto } from './dto/create-admin.dto.js';

@Injectable()
export class AdminService {
    constructor(
        @InjectModel(Admin.name)
        private readonly adminModel: Model<Admin>,
    ) { }

    async registerAdmin(adminBioData: CreateAdminDto) {
        const { email, password } = adminBioData;

        if (!email?.trim() || !password) {
            throw new BadRequestException(
                'All fields are required',
            );
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingAdmin = await this.adminModel.findOne({
            email: normalizedEmail,
        });

        if (existingAdmin) {
            throw new ConflictException(
                'An admin with this email already exists',
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const adminUser = await this.adminModel.create({
            email: normalizedEmail,
            password: hashedPassword,
        });

        return {
            message: 'Admin created successfully',
            admin: {
                id: adminUser._id,
                email: adminUser.email,
            },
        };
    }


    async loginAdmin(adminBioData: CreateAdminDto) {
        const { email, password } = adminBioData;

        if (!email?.trim() || !password) {
            throw new BadRequestException(
                'Email and password are required',
            );
        }

        const normalizedEmail = email.trim().toLowerCase();

        const admin = await this.adminModel
            .findOne({ email: normalizedEmail })
            .select('+password');

        if (!admin) {
            throw new UnauthorizedException(
                'Invalid email or password',
            );
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            admin.password,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException(
                'Invalid email or password',
            );
        }

        return {
            message: 'Login successful',
            admin: {
                id: admin._id,
                email: admin.email,
            },
        };
    }
}
