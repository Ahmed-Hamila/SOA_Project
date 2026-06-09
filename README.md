# Order & stock management System

A containerized microservices architecture with multiple communication protocols (REST, gRPC, GraphQL, Kafka).

## Overview

All services are containerized using Docker and orchestrated via Docker Compose. You can start the entire system with a single command.

## Ports
| Service              | Port  | Protocol  |
|----------------------|-------|-----------|
| api-gateway          | 3000  | REST      |
| catalog-service      | 3001  | REST      |
| order-service        | 3002  | REST      |
| stock-service        | 50051 | gRPC      |
| notification-service | —     | Kafka     |
| query-service        | 3004  | GraphQL   |
| Kafka                | 9092  | Kafka     |
| Zookeeper            | 2181  | —         |

## Getting Started

### Prerequisites
- Docker and Docker Compose, or Podman and Podman Compose
- Postman (for testing REST and GraphQL endpoints)

### Start All Services

Start the containerized microservices and infrastructure:

```fish
docker-compose up -d
```

Or if using Podman:
```fish
podman-compose up -d
```

This automatically starts all services, Kafka, and Zookeeper in isolated containers.

### Stop All Services

```fish
docker-compose down
```

Or with Podman:
```fish
podman-compose down
```

## Testing the Services

### Using Postman
A pre-configured Postman collection (`postman_collection.json`) is included with all API endpoints for:
- Catalog operations (REST)
- Order operations (REST)
- GraphQL queries (query-service)

Import `postman_collection.json` into Postman to test the APIs.

### Manual Testing with curl

```fish
# Catalog Service (REST)
curl http://localhost:3001/products

# Order Service (REST)
curl http://localhost:3002/orders

# Query Service (GraphQL)
curl -X POST http://localhost:3004/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ products { id name } }"}'
```

## Development

To develop a service locally while running others in containers, start containers without the service you want to modify:

```fish
cd catalog-service && npm run start:dev
```

## Why each protocol was chosen

### REST — catalog-service, order-service
REST is used for public-facing CRUD operations where clients need a simple,
stateless request/response interface. It is the standard for exposing resources
over HTTP and works naturally with browsers, curl, and any HTTP client.

### gRPC — order-service → stock-service
gRPC is used for the internal synchronous call between order-service and
stock-service because it requires an immediate yes/no answer before proceeding.
gRPC uses a binary protocol (Protobuf) which is faster and more type-safe than
REST for internal service-to-service communication. The contract is defined once
in stock.proto and enforced on both sides.

### Kafka — order-service → notification-service
Kafka is used for the notification because sending an email does not need to
block the order creation response. The order-service publishes an event and
moves on — notification-service consumes it independently. This decoupling means
a slow or crashed notification-service has zero impact on order creation.
Kafka also guarantees the event is not lost if the consumer is temporarily down.

### GraphQL — query-service
GraphQL is used for the read aggregation layer because it lets the client request
exactly the fields it needs in a single query, even when the data comes from
multiple services. Instead of the client making two separate REST calls to
catalog-service and order-service, query-service federates both into one
flexible endpoint.

### API Gateway
The gateway provides a single entry point at port 3000, hiding the internal
service topology from the client. It handles routing, and in a production system
would also handle authentication, rate limiting, and logging in one place.


