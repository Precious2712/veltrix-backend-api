
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';

import {
    RefreshToken,
    RefreshTokenSchema,
} from './schema/refresh-token.schema.js';

import { RefreshTokenStoreService } from './refresh-token.store.js';

@Module({
    imports: [
        UsersModule,

        MongooseModule.forFeature([
            {
                name: RefreshToken.name,
                schema: RefreshTokenSchema,
            },
        ]),
    ],

    controllers: [
        AuthController,
    ],

    providers: [
        AuthService,
        RefreshTokenStoreService,
    ],

    exports: [
        AuthService,
    ],
})


export class AuthModule { }
