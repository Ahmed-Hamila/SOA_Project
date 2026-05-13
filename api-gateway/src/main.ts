import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import axios from 'axios';
import type { Request, Response } from 'express';
import express from 'express';

const ROUTES: Record<string, string> = {
  '/catalog': process.env.CATALOG_SERVICE_URL ?? 'http://localhost:3001',
  '/orders': process.env.ORDER_SERVICE_URL ?? 'http://localhost:3002',
  '/graphql': process.env.QUERY_SERVICE_URL ?? 'http://localhost:3004',
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(async (req: Request, res: Response) => {
    const prefix = Object.keys(ROUTES).find((p) => req.path.startsWith(p));

    if (!prefix) {
      res.status(404).json({ message: `No route for ${req.path}` });
      return;
    }

    const target = ROUTES[prefix];
    console.log(`[Gateway] ${req.method} ${req.path} → ${target}`);

    try {
      const response = await axios({
        method: req.method,
        url: `${target}${req.path.replace(prefix, '')}`,
        data: req.body,
        headers: {
          'Content-Type': req.headers['content-type'] ?? 'application/json',
        },
        params: req.query,
      });
      res.status(response.status).json(response.data);
    } catch (err: unknown) {
      const error = err as { response?: { status?: number; data?: unknown } };
      const status = error.response?.status ?? 500;
      const data = error.response?.data ?? { message: 'Gateway error' };
      res.status(status).json(data);
    }
  });

  await app.listen(3000);
  console.log('api-gateway running on port 3000');
  console.log('  http://localhost:3000/catalog  → catalog-service');
  console.log('  http://localhost:3000/orders   → order-service');
  console.log('  http://localhost:3000/graphql  → query-service');
}
bootstrap();
