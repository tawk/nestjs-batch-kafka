import { IncomingEvent, IncomingRequest } from '@nestjs/microservices';
import { IncomingRequestDeserializer } from '@nestjs/microservices/deserializers/incoming-request.deserializer';
import { KafkaMessage } from 'kafkajs';

export class KafkaBatchDeserializer extends IncomingRequestDeserializer {
  // eslint-disable-next-line class-methods-use-this -- overrides IncomingRequestDeserializer#mapToSchema, which deserialize() calls on the instance
  mapToSchema(
    data: KafkaMessage[],
    // KafkaBatchServer passes the batch's topic as `channel`
    options?: { channel?: string },
  ): IncomingRequest | IncomingEvent {
    if (!options) {
      return {
        pattern: undefined,
        data: undefined,
      };
    }

    return {
      pattern: options.channel,
      data: data?.map((message) => message.value),
    };
  }
}
