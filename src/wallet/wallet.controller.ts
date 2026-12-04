
import { Body, Controller, Get, Put } from '@nestjs/common';
import { Public } from '@nestjs/authentication';

import { WalletService } from './wallet.service.js';
import { UpdateWalletDto } from './dto/update-wallet.dto.js';

@Controller('wallet')
export class WalletController {
    constructor(private readonly walletService: WalletService) { }

    @Public()
    @Put('fund')
    async fundWallet(@Body() updateWalletDto: UpdateWalletDto) {
        return this.walletService.fundWallet(updateWalletDto);
    }


    @Public()
    @Get('')
    async getWalletBalance() {
        return this.walletService.getWalletBalance();
    }
}
