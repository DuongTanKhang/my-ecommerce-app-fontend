import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Pencil, Save, X } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editActive, setEditActive] = useState(1);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`/api/Category`);
      setCategories(res.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (editingId !== null && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  const handleAdd = async () => {
    if (!name.trim() || isSaving) return;

    setIsSaving(true);
    try {
      const res = await axios.post(`/api/Category`, { name, active: 1 });
      setCategories(prev => [...prev, res.data]);
      setName('');
      toast.success('Category added successfully!');
    } catch (error) {
      console.error('Error adding category:', error);
      toast.error('Failed to add category.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditInit = (cat) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditActive(cat.active);
  };

  const handleUpdate = async () => {
    if (!editName.trim() || isSaving) return;

    setIsSaving(true);
    try {
      await axios.put(`/api/Category/${editingId}`, {
        id: editingId,
        name: editName,
        active: editActive,
      });

      setCategories(prev =>
        prev.map(c =>
          c.id === editingId ? { ...c, name: editName, active: editActive } : c
        )
      );

      setEditingId(null);
      setEditName('');
      setEditActive(1);
      toast.success('Category updated successfully!');
    } catch (error) {
      console.error('Error updating category:', error);
      toast.error('Failed to update category.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg border">
      <h2 className="text-2xl font-semibold text-center text-blue-800 mb-8">
        Category Management
      </h2>

      {/* Add New Category */}
      <div className="flex gap-3 mb-8">
        <input
          type="text"
          placeholder="Enter new category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-400"
        />
        <button
          onClick={handleAdd}
          className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 transition"
        >
          + Add
        </button>
      </div>

      {/* Category Table */}
      {isLoading ? (
        <p className="text-center text-gray-500">Loading categories...</p>
      ) : categories.length === 0 ? (
        <p className="text-center text-gray-400">No categories found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto text-sm border border-gray-200 rounded-md overflow-hidden">
            <thead className="bg-gray-100">
              <tr className="text-gray-700 uppercase text-xs">
                <th className="px-4 py-3 text-left">Category Name</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  {editingId === cat.id ? (
                    <>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          ref={inputRef}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="border px-3 py-2 rounded w-full"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editActive === 1}
                            onChange={() =>
                              setEditActive(editActive === 1 ? 0 : 1)
                            }
                            className="accent-green-600"
                          />
                          <span>{editActive ? 'Active' : 'Inactive'}</span>
                        </label>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={handleUpdate}
                          className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                        >
                          <Save size={18} />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="bg-gray-400 text-white px-2 py-1 rounded hover:bg-gray-500"
                        >
                          <X size={18} />
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {cat.name}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
                            cat.active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {cat.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleEditInit(cat)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={18} />
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ToastContainer />
    </div>
  );
}

export default CategoryManager;
