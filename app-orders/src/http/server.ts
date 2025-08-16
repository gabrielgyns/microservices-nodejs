import { fastify } from "fastify";
import { fastifyCors } from "@fastify/cors";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import z from "zod";
import { orders } from "../broker/channels/orders.ts";
import { channels } from "../broker/channels/index.ts";
import { schema } from "../db/schema/index.ts";
import { db } from "../db/client.ts";
import { dispatchOrderCreated } from "../broker/messages/order-created.ts";

const app = fastify().withTypeProvider<ZodTypeProvider>();

app.setSerializerCompiler(serializerCompiler);
app.setValidatorCompiler(validatorCompiler);

app.register(fastifyCors, { origin: "*" });

app.get("/health", () => {
  return "OK";
});

app.post(
  "/orders",
  {
    schema: {
      body: z.object({
        amount: z.coerce.number(),
      }),
    },
  },
  async (request, response) => {
    const { amount } = request.body;

    const orderId = crypto.randomUUID();
    const customerId = "4384996d-f3ad-4af1-afdf-588299bb6e15"; // Example customer ID

    dispatchOrderCreated({
      orderId,
      amount,
      customer: { id: customerId },
    });

    await db.insert(schema.orders).values({
      id: orderId,
      customerId,
      amount,
    });

    return response.status(201).send();
  }
);

app.listen({ host: "0.0.0.0", port: 3333 }).then(() => {
  console.log("[Orders] HTTP Server is running on http://0.0.0.0:3333");
});
