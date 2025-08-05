import { IsInt, IsNumber, IsString, IsUrl, Min } from "class-validator";


export class ProductDto {
    @IsInt()
    id?: number;

    @IsString()
    title: string;

    @IsUrl()
    image: string;

    @IsNumber()
    @Min(0)
    likes?: number;
}
