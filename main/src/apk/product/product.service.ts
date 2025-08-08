import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument } from './models/product.model';
import { Model } from 'mongoose';
import { ProductDto } from './dto/product.dto';
import { ProductUpdateDto } from './dto/update-product.dto';
import { User } from '@prisma/client';
import Redis from 'ioredis';
import { PrismaService } from 'src/infra/prisma/prisma.service';

@Injectable()
export class ProductService {
  constructor(
    private readonly prismaService: PrismaService,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @Inject('REDIS') private readonly redisClient: Redis,
  ) {}

  async all(): Promise<Product[]> {
    return await this.productModel.find();
  }
  async allWithLikes(userEmail: string) {
    const products = await this.all();
    const userLikedProducts = await this.redisClient.smembers(
      `likes:users:mongodb:${userEmail}`,
    );

    const results = products.map((product) => ({
      ...product,
      liked: userLikedProducts.includes(product.id.toString()),
    }));

    return results;
  }

  async like(productId: number, user: User) {
    const product = await this.getOne(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    product.likes = typeof product.likes === 'number' ? product.likes : 0;

    const redisKey = `likes:users:mongodb:${user.email}`;

    const alreadyLiked = await this.redisClient.sismember(
      redisKey,
      productId.toString(),
    );

    if (alreadyLiked) {
      product.likes = Math.max(product.likes - 1, 0);
      await this.redisClient.srem(redisKey, productId.toString());
    } else {
      product.likes += 1;
      await this.redisClient.sadd(redisKey, productId.toString());

    }

    // Сохраняем обновленное число лайков в БД
    await this.productModel.updateOne(
      { id: productId },
      { $set: { likes: product.likes } },
    );

    return { liked: !alreadyLiked, likesCount: product.likes };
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
