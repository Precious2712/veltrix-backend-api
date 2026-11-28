
import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Wallet } from './schema/wallet-schema.js';
import { UpdateWalletDto } from './dto/update-wallet.dto.js';

@Injectable()
export class WalletService {
    constructor(
        @InjectModel(Wallet.name)
        private readonly walletModel: Model<Wallet>,
    ) { }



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
            { new: true },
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
        const wallet = await this.walletModel.findOneAndUpdate(
            { wallet: 'Wallet' },
            {
                $inc: {
                    balance: amount,
                    expenses: -amount,
                },
            },
            { new: true },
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
            { new: true },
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
            { new: true },
        );

        if (!wallet) {
            throw new NotFoundException('Merchant wallet not found');
        }

        return {
            message: 'Merchant wallet funded successfully',
            wallet,
        };
    }
}
