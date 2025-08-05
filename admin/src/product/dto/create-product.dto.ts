import { IsInt, IsNumber, IsOptional, IsString, IsUrl, Min } from "class-validator";


export class ProductDto {
    @IsOptional()
    @IsInt()
    id?: number;

    @IsString()
    title: string;

    @IsUrl()
    image: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    likes?: number;
}
