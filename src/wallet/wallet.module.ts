import { Module } from '@nestjs/common';
import { WalletController } from './wallet.controller.js';
import { WalletService } from './wallet.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Wallet, WalletSchema } from './schema/wallet-schema.js';

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        {
          name: Wallet.name,
          schema: WalletSchema
        },
      ]),
  ],

  controllers: [
    WalletController
  ],

  providers: [
    WalletService
  ],

  exports: [
    WalletService
  ]
})


export class WalletModule { }
