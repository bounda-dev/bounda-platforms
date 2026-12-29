import type { View } from "./+types/view";

export const fields = ({ f }: View.FieldsArgs) => ({
  orderId: f.string().primaryKey().notPersonal(),
  status: f.string().notPersonal(),
  changedAt: f.date().notPersonal(),
});

export const holdsPersonalData = false;
