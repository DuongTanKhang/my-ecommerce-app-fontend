import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Pencil, Save, X } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function FoodTypeManager() {
  const [foodTypes, setFoodTypes] = useState([]);
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editActive, setEditActive] = useState(1);

  const inputRef = useRef(null);
  const inputAddRef = useRef(null);

  const fetchFoodTypes = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`/api/FoodType`);
      setFoodTypes(res.data);
    } catch (error) {
      console.error('Error fetching food types:', error);
      toast.error('Failed to load food types.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFoodTypes();
  }, []);

  useEffect(() => {
    if (editingId !== null && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  const handleAdd = async () => {
    if (isSaving) return;
    if (!name.trim()) {
      toast.warning('Food type name cannot be empty!');
      return;
    }
    try {
      setIsSaving(true);
      const res = await axios.post(`/api/FoodType`, { name, active: 1 });
      setFoodTypes((prev) => [...prev, res.data]);
      setName('');
      toast.success('Food type added successfully!');
      inputAddRef.current?.focus();
    } catch (error) {
      console.error('Error adding food type:', error);
      toast.error('Failed to add food type.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditInit = (foodType) => {
    setEditingId(foodType.id);
    setEditName(foodType.name);
    setEditActive(foodType.active);
  };

  const handleUpdate = async () => {
    if (isSaving) return;
    try {
      setIsSaving(true);
      await axios.put(`/api/FoodType/${editingId}`, {
        id: editingId,
        name: editName,
        active: editActive,
      });
      setFoodTypes((prev) =>
        prev.map((ft) =>
          ft.id === editingId ? { ...ft, name: editName, active: editActive } : ft
        )
      );
      setEditingId(null);
      setEditName('');
      setEditActive(1);
      toast.success('Food type updated successfully!');
    } catch (error) {
      console.error('Error updating food type:', error);
      toast.error('Failed to update food type.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg border">
      <h2 className="text-2xl font-semibold text-center text-blue-800 mb-8">Food Type Management</h2>

      <div className="flex gap-3 mb-8">
        <input
          type="text"
          placeholder="Enter new food type name"
          ref={inputAddRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-400"
        />
        <button
          onClick={handleAdd}
          disabled={isSaving}
          className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          + Add
        </button>
      </div>

      {isLoading ? (
        <p className="text-center text-gray-500">Loading food types...</p>
      ) : foodTypes.length === 0 ? (
        <p className="text-center text-gray-400">No food types found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto text-sm border border-gray-200 rounded-md overflow-hidden">
            <thead className="bg-gray-100">
              <tr className="text-gray-700 uppercase text-xs">
                <th className="px-4 py-3 text-left">Food Type Name</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {foodTypes.map((foodType) => (
                <tr key={foodType.id}>
                  {editingId === foodType.id ? (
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
                            onChange={() => setEditActive(editActive === 1 ? 0 : 1)}
                            className="accent-green-600"
                          />
                          <span>{editActive ? 'Active' : 'Inactive'}</span>
                        </label>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={handleUpdate}
                          disabled={isSaving}
                          className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600 disabled:opacity-50"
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
                      <td className="px-4 py-3 font-medium text-gray-800">{foodType.name}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${foodType.active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'}`}
                        >
                          {foodType.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleEditInit(foodType)}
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

export default FoodTypeManager;
