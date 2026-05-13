# tp-microservices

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

## Start infrastructure
```fish
podman-compose up -d
```

## Start a service (example)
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
