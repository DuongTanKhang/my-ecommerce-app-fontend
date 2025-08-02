import ReactDOM from 'react-dom';
import { X } from 'lucide-react';

function AddFoodModal({
  categories,
  foodTypes,
  name,
  setName,
  categoryId,
  setCategoryId,
  foodTypeId,
  setFoodTypeId,
  images,
  handleImageSelect,
  handleAdd,
  onClose
}) {
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex justify-center items-center">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative animate-fadeIn">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          <X size={20} />
        </button>

        {/* Title */}
        <h3 className="text-xl font-bold mb-6 text-center text-blue-700">
          Add New Food
        </h3>

        {/* Form Fields */}
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Food Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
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

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageSelect}
            className="w-full border border-gray-300 rounded-md px-4 py-2"
          />

          {/* Image Preview */}
          {images.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {images.map((file, idx) => (
                <img
                  key={idx}
                  src={URL.createObjectURL(file)}
                  alt="preview"
                  className="h-12 w-12 object-cover rounded"
                />
              ))}
            </div>
          )}

          {/* Add Button */}
          <button
            onClick={() => {
              handleAdd();
              onClose();
            }}
            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
          >
            Add Food
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default AddFoodModal;
