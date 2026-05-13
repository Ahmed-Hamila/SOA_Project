import {
  Injectable,
  OnModuleInit,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientGrpc, ClientKafka } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';
import { Order } from './order.entity';
import { CreateOrderDto } from './dto/create-order.dto';

interface StockService {
  checkAndReserve(data: {
    productId: number;
    quantity: number;
  }): Observable<{ available: boolean; message: string }>;
}

@Injectable()
export class OrdersService implements OnModuleInit {
  private stockService: StockService;
  private grpcClient: ClientGrpc;
  private kafkaClient: ClientKafka;

  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
    @Inject('STOCK_PACKAGE')
    grpcClient: object,
    @Inject('KAFKA_CLIENT')
    kafkaClient: object,
  ) {
    this.grpcClient = grpcClient as ClientGrpc;
    this.kafkaClient = kafkaClient as ClientKafka;
  }

  async onModuleInit() {
    this.stockService =
      this.grpcClient.getService<StockService>('StockService');
    await this.kafkaClient.connect();
  }

  async create(dto: CreateOrderDto) {
    // 1. Call stock-service via gRPC
    const stockResponse = await firstValueFrom(
      this.stockService.checkAndReserve({
        productId: dto.productId,
        quantity: dto.quantity,
      }),
    );

    // 2. Reject if stock insufficient
    if (!stockResponse.available) {
      throw new BadRequestException(stockResponse.message);
    }

    // 3. Save the order
    const order = this.repo.create(dto);
    const saved = await this.repo.save(order);

    // 4. Publish Kafka event
    this.kafkaClient.emit('order.created', {
      orderId: saved.id,
      productId: saved.productId,
      quantity: saved.quantity,
      customerEmail: saved.customerEmail,
      status: saved.status,
      createdAt: saved.createdAt,
    });

    console.log(`Order ${saved.id} created and event published to Kafka`);
    return saved;
  }

  findAll() {
    return this.repo.find();
  }

  findOne(id: number) {
    return this.repo.findOneBy({ id });
  }
}
