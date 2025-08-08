import { IsNumber, IsOptional, IsString, IsUrl, Min } from 'class-validator';

export class ProductUpdateDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsUrl()
  image?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  likes?: number;
}