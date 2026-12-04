import { Module } from '@nestjs/common';
import { VtuagentController } from './vtuagent.controller.js';
import { VtuagentService } from './vtuagent.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { TopUp, TopUpSchema } from './schema/vtuagent.schema.js';
import { PinModule } from '../pin/pin.module.js';
import { WalletModule } from '../wallet/wallet.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: TopUp.name,
        schema: TopUpSchema
      }
    ]),

    PinModule,

    WalletModule
  ],

  controllers: [VtuagentController],
  providers: [VtuagentService]
})


export class VtuagentModule { };