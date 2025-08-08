import {
    IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class ProductDto {
  @IsOptional()
  @IsInt()
  id?: number;

  @IsString()
  title: string;

  @IsString()
  image: string;

  @IsString()
  author: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  likes?: number;

  @IsOptional()
  @IsBoolean()
  liked?: boolean;
}
