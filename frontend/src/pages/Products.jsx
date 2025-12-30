import { useEffect, useState } from "react";
import "./Products.css"; // ✅ DOĞRU IMPORT
import axios from "../api/axios";
import { toast } from "react-toastify";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    sku: "",
    price: "",
    stock: "",
    category: "",
  });

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));
  const isAdmin = user?.role === "admin";

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get(
        `/products?page=${page}&limit=5&search=${search}`
      );
      setProducts(data.products);
      setPages(data.pages);
    } catch {
      toast.error("Failed to fetch products");
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.sku) {
      toast.error("Name and SKU are required");
      return;
    }

    if (form.price < 0 || form.stock < 0) {
      toast.error("Price and stock must be 0 or greater");
      return;
    }

    setLoading(true);
    try {
      await axios.post("/products", {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });

      toast.success("Product added successfully");
      setForm({
        name: "",
        sku: "",
        price: "",
        stock: "",
        category: "",
      });
      fetchProducts();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Product could not be added"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    setDeletingId(id);
    try {
      await axios.delete(`/products/${id}`);
      toast.success("Product deleted");
      fetchProducts();
    } catch {
      toast.error("Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="products-page"> {/* ✅ WRAPPER */}
      <h1>Products</h1>

      {/* SEARCH */}
      <input
        placeholder="Search product..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      {/* ADMIN FORM */}
      {isAdmin && (
        <form onSubmit={handleSubmit}>
          <h3>Add Product</h3>

          <input name="name" placeholder="Name" value={form.name} onChange={handleChange} />
          <input name="sku" placeholder="SKU" value={form.sku} onChange={handleChange} />
          <input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} />
          <input name="stock" type="number" placeholder="Stock" value={form.stock} onChange={handleChange} />
          <input name="category" placeholder="Category" value={form.category} onChange={handleChange} />

          <button disabled={loading}>
            {loading ? "Saving..." : "Add"}
          </button>
        </form>
      )}

      {/* TABLE */}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>SKU</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Category</th>
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {products.length === 0 && (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>
                No products found
              </td>
            </tr>
          )}

          {products.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.sku}</td>
              <td>{p.price}</td>
              <td>{p.stock}</td>
              <td>{p.category || "-"}</td>
              {isAdmin && (
                <td>
                  <button
                    onClick={() => handleDelete(p._id)}
                    disabled={deletingId === p._id}
                  >
                    {deletingId === p._id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {/* PAGINATION */}
      <div>
        {Array.from({ length: pages }, (_, i) => (
          <button
            key={i}
            onClick={() => setPage(i + 1)}
            disabled={page === i + 1}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
