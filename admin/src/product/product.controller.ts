import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { ClientProxy } from '@nestjs/microservices';
import { ProductDto } from './dto/create-product.dto';
import { ProductUpdateDto } from './dto/update-product.dto';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    @Inject('PRODUCT_SERVICE') private readonly client: ClientProxy,
  ) {}

  @Get()
  async all(@Query('token') token: string): Promise<ProductDto[]> {
    const user = await fetch('http://localhost:8001/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => res.json());

    return this.productService.allWithLikes(user.email);
  }
  @Post()
  async create(@Body() body: ProductDto) {
    const product = await this.productService.create(body);
    this.client.emit('product_created', product);
    return product;
  }

  @Post(':id/like')
  async like(@Param('id') id: string, @Query('userEmail') userEmail: string) {
    return await this.productService.like(+id, userEmail);
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return await this.productService.getOne(+id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: ProductUpdateDto) {
    const product = await this.productService.update(+id, body);
    const productGet = await this.productService.getOne(+id);
    const { id: _, ...res } = productGet;
    const resId = +id;
    this.client.emit('product_updated', { id: resId, data: res });
    return product;
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    this.client.emit('product_deleted', id);
    return await this.productService.delete(+id);
  }
}
