import { ApiProperty } from '@nestjs/swagger';
import { ROLE } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterRequest {
  @ApiProperty({
    description: 'The name of the user',
    example: 'John Doe',
    maxLength: 50,
    minLength: 1,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;

  @ApiProperty({
    description: 'The email of the user',
    example: 'tBm0u@example.com',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'The password of the user',
    example: 'password123',
    minLength: 6,
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(255)
  password: string;

  @ApiProperty({
    description: 'The role of the user',
    example: 'USER',
  })
  @IsEnum(ROLE)
  role: ROLE;
}
