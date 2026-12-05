
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type RefreshTokenDocument = HydratedDocument<RefreshToken>;

@Schema({
    collection: 'refresh_tokens',
    versionKey: false,
})


export class RefreshToken {
    @Prop({ required: true, unique: true, index: true })
    id: string;

    @Prop({ required: true, index: true })
    familyId: string;

    @Prop({ required: true, index: true })
    userId: string;

    @Prop({ required: true })
    createdAt: Date;

    @Prop({ required: true, index: true })
    expiresAt: Date;

    @Prop({ required: true, index: true })
    familyExpiresAt: Date;

    @Prop({ default: undefined })
    usedAt?: Date;

    @Prop({ type: MongooseSchema.Types.Mixed })
    claims?: Record<string, unknown>;

    @Prop({ default: false, index: true })
    revoked: boolean;
}

export const RefreshTokenSchema =
    SchemaFactory.createForClass(RefreshToken);
