import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { EventPattern, Payload } from '@nestjs/microservices';
import { ProductDto } from './dto/product.dto';
import { ProductUpdateDto } from './dto/update-product.dto';
import { HttpService } from '@nestjs/axios';
import { User } from '@prisma/client';
import { PrismaService } from 'src/infra/prisma/prisma.service';
import { lastValueFrom } from 'rxjs';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly httpService: HttpService,
  ) {}

  @Get()
  async all(@Query('token') token: string) {
    const user = await fetch('http://localhost:8001/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => res.json());

    return this.productService.allWithLikes(user.email);
  }

  @Post(':id/like')
  async like(@Param('id') id: string, @Query('token') token: string) {
    const user = await fetch('http://localhost:8001/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => res.json());
    try {
      const response = await lastValueFrom(
        this.httpService.post(
          `http://localhost:8000/api/products/${id}/like?userEmail=${user.email}`,
        ),
      );
      console.log('Liked successfully in other db', response.data);
    } catch (error) {
      console.error('Error liking product in other db', error);
    }
    if (!user?.email) {
      throw new BadRequestException('User email not found. Check your token.');
    }
    return this.productService.like(+id, user as User);
  }
  @EventPattern('product_created')
  create(@Payload() body: ProductDto) {
    console.log('RabbitMQ message received: CREATE');
    return this.productService.create(body);
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.productService.getOne(+id);
  }

  @EventPattern('product_updated')
  update(
    @Payload() payload: { id: number; data: ProductUpdateDto },
  ): Promise<boolean> {
    console.log('RabbitMQ message received: UPDATE');

    return this.productService.update(payload.id, payload.data);
  }

  @EventPattern('product_deleted')
  delete(@Payload() id: string) {
    console.log('RabbitMQ message received: DELETE');
    return this.productService.delete(+id);
  }
}
