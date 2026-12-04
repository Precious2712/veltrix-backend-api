
import {
    Controller,
    Post,
    Body,
} from '@nestjs/common';

import { AdminService } from './admin.service.js';
import { CreateAdminDto } from './dto/create-admin.dto.js';
import { Public } from '@nestjs/authentication';

@Controller('admin')
export class AdminController {
    constructor(
        private readonly adminService: AdminService,
    ) { }

    @Public()
    @Post('signup')
    async createAdmin(
        @Body() createAdminDto: CreateAdminDto,
    ) {
        return this.adminService.registerAdmin(
            createAdminDto,
        );
    }


    @Public()
    @Post('login')
    async loginAdmin(
        @Body() createAdminDto: CreateAdminDto,
    ) {
        return this.adminService.loginAdmin(
            createAdminDto,
        );
    }
}
