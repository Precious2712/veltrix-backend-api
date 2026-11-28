
import {
    Injectable,
    BadRequestException,
    Inject,
    NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
    TopUp,
    PurchaseType,
} from './schema/vtuagent.schema.js';

import { CreateVtuAgentDto } from './dto/create-vtuagent.dto.js';

import { PinService } from '../pin/pin.service.js';
import { WalletService } from '../wallet/wallet.service.js';

@Injectable()
export class VtuagentService {
    constructor(
        @InjectModel(TopUp.name)
        private readonly topUpModel: Model<TopUp>,

        @Inject(PinService)
        private readonly pinService: PinService,

        private readonly walletService: WalletService,
    ) { }

    async processTopUp(
        createVtuAgentDto: CreateVtuAgentDto,
        userId: Types.ObjectId,
    ) {
        const {
            network,
            type,
            phone,
            amount,
            category,
            dataValue,
            price,
            pin,
        } = createVtuAgentDto;

        await this.pinService.verify(userId, pin);

        
        if (
            type !== PurchaseType.AIRTIME &&
            type !== PurchaseType.DATA
        ) {
            throw new BadRequestException('Invalid purchase type');
        }

        // 3. Calculate 30% profit
        if (!Number.isFinite(price) || price <= 0) {
            throw new BadRequestException('Invalid purchase price');
        }

        const profit = Math.round(price * 0.30 * 100) / 100;

        const sellingPrice = price + profit;

        
        await this.walletService.debitWallet(price);

        let purchase: any;

        try {
            const purchaseData = {
                network,
                type,
                phone,
                price,
                profit,
                sellingPrice,
                userId,
                ...(type === PurchaseType.AIRTIME
                    ? { amount }
                    : { category, dataValue }),
            };

            purchase = await this.topUpModel.create(purchaseData);

            await this.walletService.addProfit(profit);

            return {
                message: 'Purchase recorded successfully',
                purchase,
            };

        } catch (error) {
            
            if (purchase) {
                await this.topUpModel.deleteOne({
                    _id: purchase._id,
                });
            }

            await this.walletService.refundWallet(price);

            throw error;
        }
    }

    async getUserTopUps(userId: Types.ObjectId) {
        const topUps = await this.topUpModel
            .find({ userId })
            .sort({ createdAt: -1 });

        return {
            message: 'User airtime and data retrieved successfully',
            topUps,
        };
    }

    async getUserTopUpById(
        transactionId: string,
        userId: Types.ObjectId,
    ) {
        if (!Types.ObjectId.isValid(transactionId)) {
            throw new BadRequestException('Invalid transaction ID');
        }

        const transaction = await this.topUpModel.findOne({
            _id: new Types.ObjectId(transactionId),
            userId,
        });

        if (!transaction) {
            throw new NotFoundException('Transaction not found');
        }

        return {
            message: 'Transaction retrieved successfully',
            transaction,
        };
    }
}
