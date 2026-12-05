
import { Injectable } from '@nestjs/common';
import {
    AuthenticationStorage,
    type RefreshTokenRecord,
    type RefreshTokenStore,
} from '@nestjs/authentication';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { RefreshToken } from './schema/refresh-token.schema.js';

@Injectable()
export class RefreshTokenStoreService implements RefreshTokenStore {
    constructor(
        @InjectModel(RefreshToken.name)
        private readonly refreshTokenModel: Model<RefreshToken>,

        storage: AuthenticationStorage,
    ) {
        storage.registerSource({
            refreshTokens: this,
        });
    }

    async getRefreshToken(
        id: string,
    ): Promise<RefreshTokenRecord | undefined> {
        const record = await this.refreshTokenModel
            .findOne({ id })
            .lean()
            .exec();

        if (!record) {
            return undefined;
        }

        const {
            _id,
            ...token
        } = record;

        return token as unknown as RefreshTokenRecord;
    }

    async saveRefreshToken(
        record: RefreshTokenRecord,
    ): Promise<void> {
        await this.refreshTokenModel.create(record);

        await this.refreshTokenModel.deleteMany({
            familyExpiresAt: {
                $lte: record.createdAt,
            },
        });
    }

    async markRefreshTokenUsed(
        id: string,
        at: Date,
    ): Promise<boolean> {
        const result = await this.refreshTokenModel.updateOne(
            {
                id,
                usedAt: null,
            },
            {
                $set: {
                    usedAt: at,
                },
            },
        );

        return result.modifiedCount === 1;
    }

    async revokeRefreshTokenFamily(
        familyId: string,
    ): Promise<void> {
        await this.refreshTokenModel.updateMany(
            { familyId },
            {
                $set: {
                    revoked: true,
                },
            },
        );
    }

    async isRefreshTokenFamilyRevoked(
        familyId: string,
    ): Promise<boolean> {
        const count = await this.refreshTokenModel.countDocuments({
            familyId,
            revoked: true,
        });

        return count > 0;
    }

    async revokeUserRefreshTokens(
        userId: string,
    ): Promise<void> {
        await this.refreshTokenModel.updateMany(
            { userId },
            {
                $set: {
                    revoked: true,
                },
            },
        );
    }
}
