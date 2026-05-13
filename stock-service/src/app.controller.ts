import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { stockStore } from './stock.store';

interface StockRequest {
  productId: number;
  quantity: number;
}

interface StockResponse {
  available: boolean;
  message: string;
}

@Controller()
export class AppController {
  @GrpcMethod('StockService', 'CheckAndReserve')
  checkAndReserve(data: StockRequest): StockResponse {
    const { productId, quantity } = data;
    const current = stockStore[productId];

    if (current === undefined) {
      return {
        available: false,
        message: `Product ${productId} not found in stock`,
      };
    }

    if (current < quantity) {
      return {
        available: false,
        message: `Insufficient stock: requested ${quantity}, available ${current}`,
      };
    }

    stockStore[productId] -= quantity;
    console.log(
      `Reserved ${quantity} of product ${productId}. Remaining: ${stockStore[productId]}`,
    );

    return { available: true, message: 'Stock reserved successfully' };
  }
}
