import AddUser from "@/pages/AddUser";
import Orders from "@/pages/Orders";
import Products from "@/pages/Products";
import Users from "@/pages/Users";

export default function App() {
  return (
    <main>
      <Orders />
      <Products />
      <Users />
      <AddUser />
    </main>
  );
}