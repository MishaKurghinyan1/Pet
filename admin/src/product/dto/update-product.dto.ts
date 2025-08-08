import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class ProductUpdateDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  likes?: number;
}