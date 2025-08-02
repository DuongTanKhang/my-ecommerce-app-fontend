import { useEffect, useState } from 'react';
import axios from 'axios';
import { Pencil, X } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import AddFoodModal from 'component/food/AddFoodModal';
import EditFoodModal from 'component/food/EditFoodModal';
import 'react-toastify/dist/ReactToastify.css';

function FoodManager() {
  const [showModal, setShowModal] = useState(false);
  const [editFoodData, setEditFoodData] = useState(null);

  const [foods, setFoods] = useState([]);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [foodTypeId, setFoodTypeId] = useState('');
  const [categories, setCategories] = useState([]);
  const [foodTypes, setFoodTypes] = useState([]);
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFoods = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`/api/Food`);
      setFoods(res.data);
    } catch (error) {
      toast.error('Failed to load foods');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMetaData = async () => {
    try {
      const [catRes, typeRes] = await Promise.all([
        axios.get('/api/Category'),
        axios.get('/api/FoodType'),
      ]);
      setCategories(catRes.data);
      setFoodTypes(typeRes.data);
    } catch (error) {
      console.error('Error fetching metadata:', error);
    }
  };

  useEffect(() => {
    fetchFoods();
    fetchMetaData();
  }, []);

  const handleAdd = async () => {
    if (!name || !categoryId || !foodTypeId) {
      toast.warning('Please fill all fields!');
      return;
    }

    try {
      const foodRes = await axios.post('/api/Food', {
        name,
        categoryId: parseInt(categoryId),
        foodTypeId: parseInt(foodTypeId),
      });

      const foodId = foodRes.data.id;

      for (const image of images) {
        const formData = new FormData();
        formData.append('image', image);
        formData.append('foodId', foodId);

        await axios.post('/api/FoodImage', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      toast.success('Food added!');
      setName('');
      setCategoryId('');
      setFoodTypeId('');
      setImages([]);
      fetchFoods();
    } catch (error) {
      toast.error('Failed to add food.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this food?')) return;
    try {
      await axios.delete(`/api/Food/${id}`);
      toast.success('Food deleted.');
      fetchFoods();
    } catch {
      toast.error('Failed to delete.');
    }
  };

  const handleSaveEdit = async (data) => {
    await axios.put(`/api/Food/${data.id}`, {
      id: data.id,
      name: data.name,
      categoryId: parseInt(data.categoryId),
      foodTypeId: parseInt(data.foodTypeId),
    });

    for (const image of data.images) {
      const formData = new FormData();
      formData.append('image', image);
      formData.append('foodId', data.id);

      await axios.post('/api/FoodImage', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }

    toast.success('Food updated!');
    fetchFoods();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white shadow rounded-lg border">
      <h2 className="text-2xl font-bold text-center text-blue-700 mb-6">Food Management</h2>

      <button
        onClick={() => setShowModal(true)}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition mb-6"
      >
        + Add Food
      </button>

      {showModal && (
        <AddFoodModal
          categories={categories}
          foodTypes={foodTypes}
          name={name}
          setName={setName}
          categoryId={categoryId}
          setCategoryId={setCategoryId}
          foodTypeId={foodTypeId}
          setFoodTypeId={setFoodTypeId}
          images={images}
          handleImageSelect={(e) => setImages([...e.target.files])}
          handleAdd={handleAdd}
          onClose={() => setShowModal(false)}
        />
      )}

      {editFoodData && (
        <EditFoodModal
          food={editFoodData}
          categories={categories}
          foodTypes={foodTypes}
          onClose={() => setEditFoodData(null)}
          onSave={handleSaveEdit}
        />
      )}

      {isLoading ? (
        <p className="text-center text-gray-500">Loading foods...</p>
      ) : foods.length === 0 ? (
        <p className="text-center text-gray-400">No foods found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100 text-xs text-gray-600 uppercase">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Food Type</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {foods.map((food) => (
                <tr key={food.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {food.mainImage ? (
                      <img
                        src={food.mainImage}
                        alt={food.name}
                        className="h-12 w-12 object-cover rounded border border-gray-200 shadow-sm"
                      />
                    ) : (
                      <div className="h-12 w-12 flex items-center justify-center bg-gray-100 rounded text-gray-400 text-xs">
                        No image
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">{food.name}</td>
                  <td className="px-4 py-3">{food.categoryName || <i>N/A</i>}</td>
                  <td className="px-4 py-3">{food.foodTypeName || <i>N/A</i>}</td>
                  <td className="px-4 py-3 text-center space-x-2">
                    <button
                      onClick={() => setEditFoodData(food)}
                      className="p-2 bg-blue-100 rounded-full text-blue-600 hover:bg-blue-200"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(food.id)}
                      className="p-2 bg-red-100 rounded-full text-red-600 hover:bg-red-200"
                      title="Delete"
                    >
                      <X size={16} />
                    </button>
                  </td>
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

export default FoodManager;
