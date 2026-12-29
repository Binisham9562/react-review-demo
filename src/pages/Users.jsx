import { Table } from "@/components";
import { useSearch } from "@/hooks";

const users = [
  { id: 1, name: "Asha", role: "Admin" },
  { id: 2, name: "Ravi", role: "Editor" },
];

export default function Users() {
  const { text, setText, result } = useSearch(users, "name");
  return (
    <section>
      <h2>Users</h2>
      <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Search by name" />
      <Table columns={["id", "name", "role"]} rows={result} />
    </section>
  );
}
