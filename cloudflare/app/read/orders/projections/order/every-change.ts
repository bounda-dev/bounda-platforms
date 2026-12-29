import type { Projection } from "./+types/every-change";

export const on = ["OrderPlaced", "OrderCancelled"];

const STATUS = { OrderPlaced: "placed", OrderCancelled: "cancelled" };

export const project = async ({ event, table }: Projection.Args) => {
  await table.upsert({
    orderId: event.aggregateId,
    status: STATUS[event.type],
    changedAt: new Date(event.timestamp),
  });
};
