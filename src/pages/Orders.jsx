import { useState } from "react";
import { Button, StatusBadge, Table } from "@/components";
import { formatPrice } from "@/utils/format";

const orders = [
  { id: 1, product: "Keyboard", price: 1500, status: "active" },
  { id: 2, product: "Monitor", price: 12000, status: "pending" },
];

export default function Orders() {
  const [visible, setVisible] = useState(true);
  const rows = orders.map((order) => ({
    ...order,
    price: formatPrice(order.price),
    status: <StatusBadge status={order.status} />,
  }));
  return (
    <section>
      <h2>Orders</h2>
      <Button label={visible ? "Hide" : "Show"} onClick={() => setVisible(!visible)} />
      {visible ? <Table columns={["id", "product", "price", "status"]} rows={rows} /> : null}
    </section>
  );
}