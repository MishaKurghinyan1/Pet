import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument } from './models/product.model';
import { Model } from 'mongoose';
import { ProductDto } from './dto/product.dto';
import { ProductUpdateDto } from './dto/update-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async all(): Promise<Product[]> {
    return await this.productModel.find();
  }

  async like(id: number): Promise<boolean> {
    const likes = (await this.getOne(id)).likes;
    if (!isFinite(likes)) {
      throw new NotFoundException('Product not found');
    }

    const product = await this.update(id, { likes: likes + 1 });
    return product;
  }

  async create(body: ProductDto): Promise<Product> {
    return await this.productModel.create(body);
  }

  async getOne(id: number): Promise<Product> {
    const prod = await this.productModel.findOne({ id });
    if (!prod) {
      throw new NotFoundException('Product not found');
    }
    return prod;
  }

  async update(id: number, body: ProductUpdateDto): Promise<boolean> {
    const prod = await this.productModel.findOne({
      id,
    });
    if (!prod) {
      throw new NotFoundException('Product not found');
    }
    await this.productModel.updateOne({ id }, body);
    return true;
  }

  async delete(id: number): Promise<boolean> {
    const prod = await this.productModel.findOne({ id });
    if (!prod) {
      throw new NotFoundException('Product not found');
    }
    await this.productModel.deleteOne({ id });
    return true;
  }
}
