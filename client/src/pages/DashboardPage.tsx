import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import { saveAs } from "file-saver";

import api from "../services/api";

interface Lead {
  _id: string;
  name: string;
  email: string;
  status: string;
  source: string;
}

function DashboardPage() {
  const navigate = useNavigate();

  const [loading, setLoading] =
    useState(false);

  const [leads, setLeads] = useState<
    Lead[]
  >([]);

  const [name, setName] = useState("");

  const [email, setEmail] =
    useState("");

  const [status, setStatus] =
    useState("New");

  const [source, setSource] =
    useState("Instagram");

  const [search, setSearch] =
    useState("");

  const [filterStatus, setFilterStatus] =
    useState("");

  const [filterSource, setFilterSource] =
    useState("");

  const [page, setPage] = useState(1);

  const [totalPages, setTotalPages] =
    useState(1);

  const [editingId, setEditingId] =
    useState("");

  const [editName, setEditName] =
    useState("");

  const [editEmail, setEditEmail] =
    useState("");

  const [editStatus, setEditStatus] =
    useState("");

  const [editSource, setEditSource] =
    useState("");

  const fetchLeads = async () => {
    try {
      setLoading(true);

      const token =
        localStorage.getItem("token");

      const response = await api.get(
        `/leads?page=${page}&search=${search}&status=${filterStatus}&source=${filterSource}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setLeads(response.data.data);

      setTotalPages(
        response.data.totalPages
      );
    } catch (error) {
      console.log(error);

      toast.error("Failed to fetch leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page]);

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchLeads();
    }, 500);

    return () => clearTimeout(delay);
  }, [
    search,
    filterStatus,
    filterSource,
  ]);

  const handleCreateLead = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!name || !email) {
      toast.error(
        "Name and Email required"
      );

      return;
    }

    try {
      const token =
        localStorage.getItem("token");

      await api.post(
        "/leads",
        {
          name,
          email,
          status,
          source,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(
        "Lead created successfully"
      );

      setName("");

      setEmail("");

      setStatus("New");

      setSource("Instagram");

      fetchLeads();
    } catch (error) {
      console.log(error);

      toast.error("Failed to create lead");
    }
  };

  const handleDeleteLead = async (
    id: string
  ) => {
    try {
      const token =
        localStorage.getItem("token");

      await api.delete(`/leads/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Lead deleted");

      fetchLeads();
    } catch (error) {
      console.log(error);

      toast.error("Delete failed");
    }
  };

  const handleUpdateLead = async () => {
    try {
      const token =
        localStorage.getItem("token");

      await api.put(
        `/leads/${editingId}`,
        {
          name: editName,
          email: editEmail,
          status: editStatus,
          source: editSource,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Lead updated");

      setEditingId("");

      fetchLeads();
    } catch (error) {
      console.log(error);

      toast.error("Update failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");

    toast.success("Logged out");

    navigate("/");
  };

  const exportCSV = () => {
    const headers =
      "Name,Email,Status,Source\n";

    const rows = leads
      .map(
        (lead) =>
          `${lead.name},${lead.email},${lead.status},${lead.source}`
      )
      .join("\n");

    const blob = new Blob(
      [headers + rows],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    saveAs(blob, "leads.csv");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-blue-600">
          GigFlow Dashboard
        </h1>

        <div className="flex gap-4">
          <button
            onClick={exportCSV}
            className="bg-green-600 text-white px-4 py-2 rounded-lg"
          >
            Export CSV
          </button>

          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow p-6 mb-6">
        <h2 className="text-2xl font-semibold mb-4">
          Add Lead
        </h2>

        <form
          onSubmit={handleCreateLead}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            placeholder="Name"
            className="border p-3 rounded-lg"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
          />

          <input
            type="email"
            placeholder="Email"
            className="border p-3 rounded-lg"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <select
            className="border p-3 rounded-lg"
            value={status}
            onChange={(e) =>
              setStatus(e.target.value)
            }
          >
            <option>New</option>

            <option>Contacted</option>

            <option>Qualified</option>

            <option>Lost</option>
          </select>

          <select
            className="border p-3 rounded-lg"
            value={source}
            onChange={(e) =>
              setSource(e.target.value)
            }
          >
            <option>Website</option>

            <option>Instagram</option>

            <option>Referral</option>
          </select>

          <button
            type="submit"
            className="bg-blue-600 text-white py-3 rounded-lg"
          >
            Add Lead
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-2xl font-semibold mb-4">
          Leads
        </h2>

        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <input
            type="text"
            placeholder="Search leads..."
            className="border p-3 rounded-lg flex-1"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <select
            className="border p-3 rounded-lg"
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(
                e.target.value
              )
            }
          >
            <option value="">
              All Status
            </option>

            <option value="New">
              New
            </option>

            <option value="Contacted">
              Contacted
            </option>

            <option value="Qualified">
              Qualified
            </option>

            <option value="Lost">
              Lost
            </option>
          </select>

          <select
            className="border p-3 rounded-lg"
            value={filterSource}
            onChange={(e) =>
              setFilterSource(
                e.target.value
              )
            }
          >
            <option value="">
              All Sources
            </option>

            <option value="Website">
              Website
            </option>

            <option value="Instagram">
              Instagram
            </option>

            <option value="Referral">
              Referral
            </option>
          </select>
        </div>

        {loading && (
          <p className="text-center py-4">
            Loading leads...
          </p>
        )}

        {!loading && leads.length === 0 && (
          <p className="text-center py-4 text-gray-500">
            No leads found
          </p>
        )}

        {!loading && leads.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-3 text-left">
                    Name
                  </th>

                  <th className="p-3 text-left">
                    Email
                  </th>

                  <th className="p-3 text-left">
                    Status
                  </th>

                  <th className="p-3 text-left">
                    Source
                  </th>

                  <th className="p-3 text-left">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {leads.map((lead) => (
                  <tr
                    key={lead._id}
                    className="border-t"
                  >
                    <td className="p-3">
                      {lead.name}
                    </td>

                    <td className="p-3">
                      {lead.email}
                    </td>

                    <td className="p-3">
                      {lead.status}
                    </td>

                    <td className="p-3">
                      {lead.source}
                    </td>

                    <td className="p-3 flex gap-2">
                      <button
                        onClick={() =>
                          handleDeleteLead(
                            lead._id
                          )
                        }
                        className="bg-red-500 text-white px-4 py-2 rounded-lg"
                      >
                        Delete
                      </button>

                      <button
                        onClick={() => {
                          setEditingId(
                            lead._id
                          );

                          setEditName(
                            lead.name
                          );

                          setEditEmail(
                            lead.email
                          );

                          setEditStatus(
                            lead.status
                          );

                          setEditSource(
                            lead.source
                          );
                        }}
                        className="bg-yellow-500 text-white px-4 py-2 rounded-lg"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-center items-center gap-4 mt-6">
              <button
                disabled={page === 1}
                onClick={() =>
                  setPage(
                    (prev) => prev - 1
                  )
                }
                className="bg-gray-300 px-4 py-2 rounded-lg disabled:opacity-50"
              >
                Previous
              </button>

              <span className="font-semibold">
                Page {page} of{" "}
                {totalPages}
              </span>

              <button
                disabled={
                  page === totalPages
                }
                onClick={() =>
                  setPage(
                    (prev) => prev + 1
                  )
                }
                className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {editingId && (
          <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
            <div className="bg-white p-6 rounded-2xl w-[400px]">
              <h2 className="text-2xl font-bold mb-4">
                Edit Lead
              </h2>

              <div className="flex flex-col gap-4">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) =>
                    setEditName(
                      e.target.value
                    )
                  }
                  className="border p-3 rounded-lg"
                />

                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) =>
                    setEditEmail(
                      e.target.value
                    )
                  }
                  className="border p-3 rounded-lg"
                />

                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(
                      e.target.value
                    )
                  }
                  className="border p-3 rounded-lg"
                >
                  <option>New</option>

                  <option>
                    Contacted
                  </option>

                  <option>
                    Qualified
                  </option>

                  <option>Lost</option>
                </select>

                <select
                  value={editSource}
                  onChange={(e) =>
                    setEditSource(
                      e.target.value
                    )
                  }
                  className="border p-3 rounded-lg"
                >
                  <option>Website</option>

                  <option>
                    Instagram
                  </option>

                  <option>
                    Referral
                  </option>
                </select>

                <div className="flex gap-4">
                  <button
                    onClick={
                      handleUpdateLead
                    }
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex-1"
                  >
                    Save
                  </button>

                  <button
                    onClick={() =>
                      setEditingId("")
                    }
                    className="bg-gray-400 text-white px-4 py-2 rounded-lg flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;