
import {
    IsNumber,
    IsNotEmpty,
} from 'class-validator';


export class CreateWalletDto {
    @IsNotEmpty()
    @IsNumber()
    balance: number

    @IsNotEmpty()
    @IsNumber()
    expenses: number

    @IsNotEmpty()
    @IsNumber()
    profit: number

    @IsNotEmpty()
    @IsNumber()
    totalFunded: number
}
