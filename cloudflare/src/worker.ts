import { connect, createBoundaObject, tenantStub } from "@bounda-dev/cloudflare";
import { registry } from "../.bounda/registry.ts";
import config from "../bounda.config.ts";
import release from "../release.json" with { type: "json" };

export class Store extends createBoundaObject({ registry, config }) {}

const ORDER = /^\/orders\/([0-9a-f-]{36})$/;

// What every platform here answers, so that one check runs against them all: see the README.
export default {
  async fetch(request, env) {
    const { success } = await env.REQUESTS.limit({ key: "everyone" });
    if (!success) return new Response("Too many requests", { status: 429 });
    const { pathname } = new URL(request.url);
    if (pathname === "/release") return Response.json(release);
    const orderId = ORDER.exec(pathname)?.[1];
    if (orderId === undefined) return new Response("Not found", { status: 404 });
    const store = connect<typeof registry>(tenantStub({ config, env, tenant: "default" }));
    if (request.method === "PUT") await store.commands.placeOrder({ orderId });
    return Response.json(await store.queries.orderStatus({ orderId }));
  },
} satisfies ExportedHandler<Env>;
