import type { Command } from "./+types/place-order";

export const payload = ({ z, notPersonal }: Command.PayloadArgs) =>
  z.object({ orderId: notPersonal(z.uuid()) });

export const handler = ({ state, events }: Command.HandlerArgs) =>
  state.status === undefined ? [events.orderPlaced()] : [];
