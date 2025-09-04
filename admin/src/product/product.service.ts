import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Products } from './entities/productr.entity';
import { Repository } from 'typeorm';
import { ProductDto } from './dto/create-product.dto';
import { ProductUpdateDto } from './dto/update-product.dto';
import { Redis } from 'ioredis';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Products)
    private readonly productRepository: Repository<Products>,
    @Inject('REDIS') private readonly redisClient: Redis,
  ) {}

  async allWithLikes(userEmail: string): Promise<ProductDto[]> {
    const products = await this.all();
    const userLikedProducts = await this.redisClient.smembers(
      `likes:users:mysql:${userEmail}`,
    );

    return products.map((product) => ({
      ...product,
      liked: userLikedProducts.includes(product.id.toString()),
    }));
  }

  async all(): Promise<Products[]> {
    return await this.productRepository.find();
  }

  async like(
    productId: number,
    userEmail: string,
  ): Promise<{ liked: boolean }> {
    const product = await this.getOne(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const redisKey = `likes:users:mysql:${userEmail}`;
    const userLikes = await this.redisClient.smembers(redisKey);
    const productIdStr = productId.toString();

    const alreadyLiked = userLikes.includes(productIdStr);

    if (alreadyLiked) {
      product.likes = Math.max(0, product.likes - 1);
      await this.redisClient.srem(redisKey, productIdStr);
      await this.redisClient.del(`likes:${productIdStr}:${userEmail}`);
    } else {
      product.likes += 1;
      await this.redisClient.sadd(redisKey, productIdStr);

      const likeData = {
        productId,
        title: product.title,
        author: product.author,
        likedBy: userEmail,
        likedAt: new Date().toISOString(),
      };

      await this.redisClient.call(
        'JSON.SET',
        `likes:history:${userEmail}:${productIdStr}`,
        '$',
        JSON.stringify(likeData),
      );
    }

    await this.productRepository.save(product);
    return { liked: !alreadyLiked };
  }

  async create(body: ProductDto): Promise<Products> {
    return await this.productRepository.save(body);
  }

  async getOne(id: number): Promise<Products> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async update(id: number, body: ProductUpdateDto): Promise<Products> {
    const product = await this.getOne(id);
    Object.assign(product, body);
    return await this.productRepository.save(product);
  }

  async delete(id: number): Promise<boolean> {
    await this.productRepository.delete(id);
    return true;
  }
}
