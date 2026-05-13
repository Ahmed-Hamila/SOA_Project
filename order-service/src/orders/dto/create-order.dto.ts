import { IsNumber, IsPositive, IsEmail, IsInt } from 'class-validator';

export class CreateOrderDto {
  @IsNumber()
  @IsPositive()
  productId: number;

  @IsInt()
  @IsPositive()
  quantity: number;

  @IsEmail()
  customerEmail: string;
}
