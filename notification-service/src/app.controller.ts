import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

interface OrderCreatedEvent {
  orderId: number;
  productId: number;
  quantity: number;
  customerEmail: string;
  status: string;
  createdAt: string;
}

@Controller()
export class AppController {
  @EventPattern('order.created')
  handleOrderCreated(@Payload() data: OrderCreatedEvent) {
    const timestamp = new Date().toISOString();
    console.log(
      `[${timestamp}] 📧 Confirmation sent to ${data.customerEmail} for order #${data.orderId}`,
    );
    console.log(
      `  → Product: ${data.productId}, Quantity: ${data.quantity}, Status: ${data.status}`,
    );
  }
}
