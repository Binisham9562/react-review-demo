import { StatusBadge, Table } from "@/components";
import { formatPrice } from "@/utils/format";

const products = [
  { id: 1, name: "Keyboard", price: 1500, status: "active" },
  { id: 2, name: "Webcam", price: 2300, status: "inactive" },
];

export default function Products() {
  const rows = products.map((product) => ({
    ...product,
    price: formatPrice(product.price),
    status: <StatusBadge status={product.status} />,
  }));
  return (
    <section>
      <h2>Products</h2>
      <Table columns={["id", "name", "price", "status"]} rows={rows} />
    </section>
  );
}