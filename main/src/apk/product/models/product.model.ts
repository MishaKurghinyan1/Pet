import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
export class Product {
  @Prop({ type: Number, required: true, unique: true })
  id: number;

  @Prop()
  title: string;

  @Prop()
  image: string;

  @Prop()
  author: string;

  @Prop({ default: 0 })
  likes: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
