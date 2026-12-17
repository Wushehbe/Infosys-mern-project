import { useEffect, useState } from "react";
import { Link } from "react-router";
import { adminFetch } from "./adminApi";

export default function AdminPassengers() {
  const [data, setData] = useState({ docs: [], page: 1, totalPages: 1, totalDocs: 0 });
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  const load = () =>
    adminFetch(`/passengers?page=${page}&limit=10`)
      .then(setData)
      .catch((e) => setError(e.message));

  useEffect(() => { load(); }, [page]);

  const remove = async (p) => {
    if (!confirm(`Delete ${p.username}?`)) return;
    try {
      await adminFetch(`/passengers/${p._id}`, { method: "DELETE" });
      load();
    } catch (e) { alert(e.message); }
  };

  const address = (a = {}) =>
    [a.street, a.city, a.state, a.postalCode, a.country].filter(Boolean).join(", ") || "—";

  return (
    <div>
      <h1>Passengers <small>({data.totalDocs} total)</small></h1>
      {error && <p style={{ color: "#dc2626" }}>{error}</p>}

      <table>
        <thead>
          <tr><th>Username</th><th>Email</th><th>Telephone</th><th>Birthdate</th><th>Address</th><th></th></tr>
        </thead>
        <tbody>
          {data.docs.map((p) => (
            <tr key={p._id}>
              <td>{p.username}</td>
              <td>{p.email}</td>
              <td>{p.telephone}</td>
              <td>{p.birthdate}</td>
              <td>{address(p.address)}</td>
              <td>
                <Link to={`/admin/passengers/${p._id}`}>View / Edit</Link>{" "}
                <button onClick={() => remove(p)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.docs.length === 0 && <p>No passengers found.</p>}

      <div style={{ marginTop: 12 }}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
        <span> Page {data.page} of {data.totalPages} </span>
        <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}