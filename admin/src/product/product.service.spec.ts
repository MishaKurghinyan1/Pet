import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductService } from './product.service';
import { Product } from './entities/productr.entity';
import { ProductController } from './product.controller';
import { Test } from '@nestjs/testing';

describe('ProductService', () => {
  let service: ProductService;
  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          dropSchema: true,
          entities: [Product],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Product]),
      ],
      controllers: [ProductController],
      providers: [ProductService],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a product', async () => {
    const created = await service.create({
      id: 0,
      title: 'Test',
      image: 'Test.jpg',
      author: 'Test',
      likes: 10,
    });
    expect(created).toBeDefined();
  });
  it('should get all products', async () => {
    const products = await service.all();
    expect(products).toBeDefined();
  });

  it('should create and get one product', async () => {
    const created = await service.create({
      id: 0,
      title: 'Test',
      image: 'Test.jpg',
      author: 'Test',
      likes: 10,
    });
    const prod = await service.getOne(created.id);
    expect(prod).toMatchObject({
      id: created.id,
      title: 'Test',
      image: 'Test.jpg',
      likes: 10,
    });
  });

  it('should create and update product', async () => {
    const created = await service.create({
      id: 0,
      title: 'Test',
      image: 'Test.jpg',
      author: 'Test',
      likes: 10,
    });
    const updated = await service.update(created.id, { title: 'Updated' });
    expect(updated).toBe(true);
  });
  it('should create and delete product', async () => {
    const created = await service.create({
      id: 0,
      title: 'Test',
      image: 'Test.jpg',
      author: 'Test',
      likes: 10,
    });
    const deleted = await service.delete(created.id);
    expect(deleted).toBe(true);
  });
});
