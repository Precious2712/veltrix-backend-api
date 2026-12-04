
import {
    BadRequestException,
    Injectable,
    NotFoundException,
    OnModuleInit,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Wallet } from './schema/wallet-schema.js';
import { UpdateWalletDto } from './dto/update-wallet.dto.js';

@Injectable()
export class WalletService implements OnModuleInit {
    constructor(
        @InjectModel(Wallet.name)
        private readonly walletModel: Model<Wallet>,
    ) { }


    async onModuleInit() {
        await this.walletModel.updateOne(
            { wallet: 'Wallet' },
            {
                $setOnInsert: {
                    wallet: 'Wallet',
                    balance: 0,
                    expenses: 0,
                    profit: 0,
                    totalFunded: 0,
                },
            },
            { upsert: true },
        );
    }


    async debitWallet(amount: number) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new BadRequestException('Invalid debit amount');
        }

        const wallet = await this.walletModel.findOneAndUpdate(
            {
                wallet: 'Wallet',
                balance: { $gte: amount },
            },
            {
                $inc: {
                    balance: -amount,
                    expenses: amount,
                },
            },
            { returnDocument: 'after' },
        );

        if (!wallet) {
            const existingWallet = await this.walletModel.findOne({
                wallet: 'Wallet',
            });

            if (!existingWallet) {
                throw new NotFoundException('Merchant wallet not found');
            }

            throw new BadRequestException(
                'Insufficient wallet balance',
            );
        }

        return wallet;
    }


    async refundWallet(amount: number) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new BadRequestException('Invalid refund amount');
        }

        const wallet = await this.walletModel.findOneAndUpdate(
            { wallet: 'Wallet' },
            {
                $inc: {
                    balance: amount,
                    expenses: -amount,
                },
            },
            { returnDocument: 'after' },
        );

        if (!wallet) {
            throw new NotFoundException('Merchant wallet not found');
        }

        return wallet;
    }


    async addProfit(amount: number) {
        if (!Number.isFinite(amount) || amount < 0) {
            throw new BadRequestException('Invalid profit amount');
        }

        const wallet = await this.walletModel.findOneAndUpdate(
            { wallet: 'Wallet' },
            {
                $inc: {
                    profit: amount,
                },
            },
            { returnDocument: 'after' },
        );

        if (!wallet) {
            throw new NotFoundException('Merchant wallet not found');
        }

        return wallet;
    }


    async fundWallet(updateWalletDto: UpdateWalletDto) {
        const { amount } = updateWalletDto;

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new BadRequestException('Invalid funding amount');
        }

        const wallet = await this.walletModel.findOneAndUpdate(
            { wallet: 'Wallet' },
            {
                $inc: {
                    balance: amount,
                    totalFunded: amount,
                },
            },
            { returnDocument: 'after' },
        );

        if (!wallet) {
            throw new NotFoundException('Merchant wallet not found');
        }

        return {
            message: 'Merchant wallet funded successfully',
            wallet,
        };
    }


    async getWalletBalance() {
        const walletDoc = await this.walletModel.findOne({
            wallet: 'Wallet',
        });

        if (!walletDoc) {
            throw new NotFoundException('No wallet found');
        }

        return {
            message: 'Wallet retrieved successfully',
            wallet: walletDoc,
        };
    }
}
