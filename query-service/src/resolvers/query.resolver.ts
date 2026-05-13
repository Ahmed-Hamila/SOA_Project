import { Resolver, Query, Args, ID } from '@nestjs/graphql';
import { Product } from '../models/product.model';
import { Order } from '../models/order.model';
import axios from 'axios';

@Resolver()
export class QueryResolver {
  private readonly catalogUrl =
    process.env.CATALOG_SERVICE_URL ?? 'http://localhost:3001';
  private readonly orderUrl =
    process.env.ORDER_SERVICE_URL ?? 'http://localhost:3002';

  @Query(() => [Product])
  async products(): Promise<Product[]> {
    const { data } = await axios.get(`${this.catalogUrl}/products`);
    return data;
  }

  @Query(() => [Order])
  async orders(): Promise<Order[]> {
    const { data } = await axios.get(`${this.orderUrl}/orders`);
    return data;
  }

  @Query(() => Order, { nullable: true })
  async orderById(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<Order | null> {
    try {
      const { data } = await axios.get(`${this.orderUrl}/orders/${id}`);
      return data;
    } catch {
      return null;
    }
  }
}
