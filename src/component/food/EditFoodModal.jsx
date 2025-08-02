import ReactDOM from 'react-dom';
import { X } from 'lucide-react';
import { useState, useEffect } from 'react';

function EditFoodModal({
  food,
  categories,
  foodTypes,
  onClose,
  onSave
}) {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [foodTypeId, setFoodTypeId] = useState('');
  const [replaceMainImage, setReplaceMainImage] = useState(null);
  const [oldImages, setOldImages] = useState([]); // Ảnh phụ cũ
  const [deletedImageIds, setDeletedImageIds] = useState([]);
  const [newImages, setNewImages] = useState([]); // Ảnh phụ mới

  useEffect(() => {
    setName(food.name);
    setCategoryId(food.categoryId?.toString() || '');
    setFoodTypeId(food.foodTypeId?.toString() || '');
    setReplaceMainImage(null);
    setOldImages(food.images || []);   // Danh sách ảnh phụ gốc
    setDeletedImageIds([]);
    setNewImages([]);
  }, [food]);

  const handleNewImageSelect = (e) => {
    setNewImages([...e.target.files]);
  };

  const handleDeleteOldImage = (imageId) => {
    setDeletedImageIds([...deletedImageIds, imageId]);
    setOldImages(oldImages.filter(img => img.id !== imageId));
  };

  const handleSubmit = async () => {
    if (!name || !categoryId || !foodTypeId) {
      alert('Please fill all fields!');
      return;
    }

    try {
      // 1️⃣ Cập nhật thông tin cơ bản
      await fetch(`/api/Food/${food.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: food.id,
          name,
          categoryId: parseInt(categoryId),
          foodTypeId: parseInt(foodTypeId),
        }),
      });

      // 2️⃣ Nếu có thay ảnh chính
      if (replaceMainImage) {
        const formData = new FormData();
        formData.append('image', replaceMainImage);
        formData.append('foodId', food.id);

        await fetch('/api/FoodImage/ReplaceMain', { method: 'POST', body: formData });
      }

      // 3️⃣ Xóa ảnh phụ cũ
      for (const imageId of deletedImageIds) {
        await fetch(`/api/FoodImage/${imageId}`, { method: 'DELETE' });
      }

      // 4️⃣ Upload ảnh phụ mới
      for (const image of newImages) {
        const formData = new FormData();
        formData.append('image', image);
        formData.append('foodId', food.id);

        await fetch('/api/FoodImage', { method: 'POST', body: formData });
      }

      onSave();
      onClose();
    } catch {
      alert('Update failed.');
    }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex justify-center items-center">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative animate-fadeIn">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          <X size={20} />
        </button>

        <h3 className="text-xl font-bold mb-6 text-center text-blue-700">
          Edit Food
        </h3>

        {/* Form */}
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Food Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2"
          />

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2"
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>

          <select
            value={foodTypeId}
            onChange={(e) => setFoodTypeId(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2"
          >
            <option value="">Select Food Type</option>
            {foodTypes.map((type) => (
              <option key={type.id} value={type.id}>{type.name}</option>
            ))}
          </select>

          {/* Ảnh chính */}
          <div>
            <p className="text-gray-600 text-sm mb-1">Main Image:</p>
            {replaceMainImage ? (
              <img src={URL.createObjectURL(replaceMainImage)} alt="Preview"
                   className="h-20 w-20 object-cover rounded mb-2" />
            ) : (
              food.mainImage && (
                <img src={food.mainImage} alt={food.name}
                     className="h-20 w-20 object-cover rounded mb-2" />
              )
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setReplaceMainImage(e.target.files[0])}
              className="w-full border border-gray-300 rounded-md px-4 py-2"
            />
          </div>

          {/* Ảnh phụ cũ */}
          {oldImages.length > 0 && (
            <div>
              <p className="text-gray-600 text-sm mb-1">Old Images:</p>
              <div className="flex flex-wrap gap-2">
                {oldImages.map(img => (
                  <div key={img.id} className="relative">
                    <img
                      src={img.url}
                      alt="Old"
                      className="h-12 w-12 object-cover rounded border"
                    />
                    <button
                      onClick={() => handleDeleteOldImage(img.id)}
                      className="absolute top-0 right-0 bg-red-600 text-white rounded-full text-xs p-0.5"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload ảnh phụ mới */}
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleNewImageSelect}
            className="w-full border border-gray-300 rounded-md px-4 py-2"
          />

          {newImages.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {newImages.map((file, idx) => (
                <img
                  key={idx}
                  src={URL.createObjectURL(file)}
                  alt="preview"
                  className="h-12 w-12 object-cover rounded"
                />
              ))}
            </div>
          )}

          <button
            onClick={handleSubmit}
            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default EditFoodModal;
