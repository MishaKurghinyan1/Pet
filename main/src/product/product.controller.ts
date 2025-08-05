import { Controller, Get, Param, Post } from '@nestjs/common';
import { ProductService } from './product.service';
import { EventPattern, Payload } from '@nestjs/microservices';
import { ProductDto } from './dto/product.dto';
import { ProductUpdateDto } from './dto/update-product.dto';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly httpService: HttpService,
  ) {}

  @Get()
  all() {
    return this.productService.all();
  }

  @Post(':id/like')
  async like(@Param('id') id: string) {
    this.httpService
      .post(`http://localhost:8000/api/products/${id}/like`, {})
      .subscribe({
        next: (response) => console.log('Liked successfully', response.data),
        error: (err) => console.error('Error liking product', err),
      });

    return this.productService.like(+id);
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
