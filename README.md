# @tawk.to/nestjs-batch-kafka

Process and publish Kafka messages in batches in NestJS. `KafkaBatchServer` runs the kafkajs consumer with `eachBatch` and hands each handler the whole batch, with kafkajs' batch controls (`resolveOffset`, `heartbeat`, `commitOffsetsIfNecessary`, …). `KafkaBatchClient` adds batch publishing to `ClientKafka`. Both build on `ServerKafka` and `ClientKafka` from `@nestjs/microservices`.

## Versioning

This package is NestJS-coupled: the MAJOR slot tracks the NestJS major it targets (currently `11.x` → `@nestjs/* ^11`).

| Bump  | When                                                                                                     |
| ----- | -------------------------------------------------------------------------------------------------------- |
| MAJOR | NestJS major upgrade (e.g. `11.x` → `12.0.0` when moving to `@nestjs/* ^12`)                             |
| MINOR | Breaking change within the NestJS major — **must** carry a `**Breaking Change**` label in `CHANGELOG.md` |
| PATCH | Backward-compatible fix                                                                                  |

## Installation

```bash
npm install @tawk.to/nestjs-batch-kafka
```

Requires Node >= 20.19.0 and NestJS 11. The app provides the peer dependencies: `@nestjs/common` and `@nestjs/microservices` (^11), `kafkajs` (^2.2.4) and `rxjs` (^7).

## Development

```bash
nvm use
npm ci
npm run sanity # typecheck, lint, test, build
```

The tests are integration tests against a Kafka cluster with brokers on `localhost:52800` and `localhost:52801`: the `kafka-2.8.0` stack from the shared test compose files (`$TEST_COMPOSE_ROOT/kafka-2.8.0`). Start it before `npm test`.

## Publishing

Releases are published by hand. `prepublishOnly` runs `sanity`, so the Kafka test cluster must be up.

```bash
npm publish
git tag v<version>
git push origin v<version>
```

The tag doesn't trigger a publish: the GitHub workflow only runs on manual dispatch.

### Local (Verdaccio)

```bash
npm run publish:local
```

Start Verdaccio if it's not already running:

```bash
npx verdaccio
```

## Overview

To use the batch Kafka consumer, initialize `KafkaBatchServer` in your `main.ts` file by connecting the microservice to your app.

```typescript
const app = await NestFactory.createMicroservice<MicroserviceOptions>(
	AppModule,
	{
		// The config is the same as the KafkaOptions from the @nestjs/microservices package
		strategy: new KafkaBatchServer({
			client: {
				brokers: ['localhost:52800', 'localhost:52801']
			},
			consumer: {
				groupId: 'test',
				heartbeatInterval: 5000,
				sessionTimeout: 30000
			},
			run: {
				autoCommitInterval: 5000,
				autoCommitThreshold: 100,
				partitionsConsumedConcurrently: 4
			}
		})
	}
);
```

Then you can start consuming the events in batches as follow

```typescript
@BatchProcessor('test')
  async test(
    @Payload() data: any[],
    @Ctx() context: KafkaBatchContext,
  ) {
    const heartbeat = context.getHeartbeat();
    const resolveOffset = context.getResolveOffset();
    const commitOffsetsIfNecessary = context.getCommitOffsetsIfNecessary();

    await heartbeat();

    for (const message of data) {
      console.log(message);
    }

    resolveOffset(context.getMessages().at(-1).offset);
    console.log("Batch resolved");

    await heartbeat();
    await commitOffsetsIfNecessary();
  }
```

### Context

The `KafkaBatchContext` object provides the necessary components from `kafkajs`'s [`EachBatchPayload`](https://kafka.js.org/docs/consuming#a-name-each-batch-a-eachbatch):

<table>
	<tr>
		<th>Method</td>
		<th>Type</th>
		<th>Description</td>
	</tr>
	<tr>
		<td><code>getMessages</code></td>
		<td><code>KafkaMessage[]</code></td>
		<td>Get the raw messages from Kafka in the batch</td>
	</tr>
	<tr>
		<td><code>getConsumer</code></td>
		<td><code>Consumer</code></td>
		<td>Get the consumer instance</td>
	</tr>
	<tr>
		<td><code>getResolveOffset</code></td>
		<td><code>function</code></td>
		<td>Get the resolve offset method</td>
	</tr>
	<tr>
		<td><code>getHeartbeat</code></td>
		<td><code>function</code></td>
		<td>Get the heartbeat method</td>
	</tr>
	<tr>
		<td><code>getPause</code></td>
		<td><code>function</code></td>
		<td>Get the pause method</td>
	</tr>
	<tr>
		<td><code>getCommitOffsetsIfNecessary</code></td>
		<td><code>function</code></td>
		<td>Get the commit offsets if necessary method</td>
	</tr>
	<tr>
		<td><code>getUncommittedOffsets</code></td>
		<td><code>OffsetsByTopicPartition</code></td>
		<td>Get the uncommitted offsets</td>
	</tr>
	<tr>
		<td><code>getIsRunning</code></td>
		<td><code>boolean</code></td>
		<td>Indicate if the consumer is still running</td>
	</tr>
	<tr>
		<td><code>getIsStale</code></td>
		<td><code>boolean</code></td>
		<td>Indicate if the consumer is stale</td>
	</tr>
</table>

### Client

The `KafkaBatchClient` is exactly the same as the `KafkaClient` from the `@nestjs/microservices` package, except that `client.send` method is removed from the client as batch messages should not be used for `request-response` communication. On top of that, `KafkaBatchClient` also have the capability to [publish batch messages](https://kafka.js.org/docs/producing#producing-messages) or [publish to multiple topics](https://kafka.js.org/docs/producing#producing-to-multiple-topics) just like in `kafkajs`.

```typescript
@Module({
	imports: [
		ClientsModule.register([
			{
				name: 'KAFKA_BATCH_CLIENT',
				customClass: KafkaBatchClient,
				options: {
					client: {
						brokers: ['localhost:52800', 'localhost:52801']
					},
					consumer: {
						groupId: 'test',
						heartbeatInterval: 5000,
						sessionTimeout: 30000
					}
				}
			}
		])
	]
})
export class AppModule {}
```

Then you can inject and use the `KafkaBatchClient` in your service as follow

```typescript
@Injectable()
export class AppService {
	constructor(
		@Inject('KAFKA_BATCH_CLIENT')
		private kafkaClient: KafkaBatchClient
	) {}

	async eventToBatch() {
		this.kafkaClient.emit('test', { example: 'data' });
	}

	async publishBatch() {
		// equivalent to kafkajs producer.send
		this.kafkaClient.emitBatch('test', {
			messages: [{ example: 'data1' }, { example: 'data2' }]
		});
	}

	async publishBatchTopics() {
		// will publish to two topics, topic1 and topic2
		// equivalent to kafkajs producer.sendBatch
		this.kafkaClient.emitBatchTopics([
			{
				pattern: 'topic1',
				data: [{ example: 'data11' }, { example: 'data12' }]
			},
			{
				pattern: 'topic2',
				data: [{ example: 'data21' }, { example: 'data22' }]
			}
		]);
	}
}
```

Calling `send` with the `KafkaBatchClient` will result in an error.

```typescript
this.kafkaClient.send('send', { data: 'data' }); // Error
```
