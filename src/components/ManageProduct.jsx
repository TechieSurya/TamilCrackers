import React, { useState } from "react";
import { Eye, Edit, Trash2, Plus, Upload } from "lucide-react";

const ManageProduct = () => {
  const [slides, setSlides] = useState([
    {
      id: 1,
      title: "One Sound Cracker",
      subtitle: "Eco-Friendly Celebration",
      description: "Bring joy to your festival with vibrant and safe crackers",
      buttonText: "Shop Now",
      buttonLink: "/",
      image: "https://via.placeholder.com/300x200",
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null); // store which slide is being edited
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    buttonText: "",
    buttonLink: "",
    image: "",
  });

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Open modal for Add
  const handleAddClick = () => {
    setEditingSlide(null);
    setFormData({
      title: "",
      subtitle: "",
      description: "",
      buttonText: "",
      buttonLink: "",
      image: "",
    });
    setShowModal(true);
  };

  // Open modal for Edit
  const handleEditClick = (slide) => {
    setEditingSlide(slide.id);
    setFormData(slide);
    setShowModal(true);
  };

  // Save (Add or Update)
  const handleSave = () => {
    if (!formData.title || !formData.image) {
      alert("Title and Image are required!");
      return;
    }

    if (editingSlide) {
      // Update existing
      setSlides((prev) =>
        prev.map((s) => (s.id === editingSlide ? { ...formData, id: s.id } : s))
      );
    } else {
      // Add new
      setSlides((prev) => [...prev, { ...formData, id: Date.now() }]);
    }

    setShowModal(false);
    setEditingSlide(null);
  };

  // Delete
  const handleDelete = (id) => {
    setSlides((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="p-6 h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Slider Management</h1>
          <p className="text-gray-600 text-sm">
            Manage your homepage hero slider content
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
        >
          <Plus className="w-4 h-4" /> Add Slide
        </button>
      </div>

      {/* Slides */}
      <div className="space-y-4">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className="border rounded-lg p-6 flex justify-between items-center"
          >
            {/* Left content */}
            <div className="flex-1 pr-6">
              <p className="text-sm font-medium text-gray-500">
                Slide {index + 1} &nbsp; {slide.subtitle}
              </p>
              <h2 className="text-xl font-bold mt-1">{slide.title}</h2>
              <p className="text-gray-700 mt-2">{slide.description}</p>
              <div className="mt-3">
                <button className="border border-black px-4 py-1 rounded-full text-sm hover:bg-gray-100">
                  {slide.buttonText}
                </button>
                <span className="ml-2 text-gray-500 text-sm">
                  → {slide.buttonLink}
                </span>
              </div>
            </div>

            {/* Right image */}
            <div className="w-60 h-32 overflow-hidden rounded-md">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 ml-4">
              <button className="p-2 border rounded hover:bg-gray-100">
                <Eye className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleEditClick(slide)}
                className="p-2 border rounded hover:bg-gray-100"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(slide.id)}
                className="p-2 border rounded hover:bg-gray-100 text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white p-6 rounded-lg w-[500px] shadow-lg">
            <h2 className="text-lg font-bold mb-4">
              {editingSlide ? "Edit Slide" : "Add New Slide"}
            </h2>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <input
                type="text"
                name="title"
                placeholder="Title"
                value={formData.title}
                onChange={handleChange}
                className="border p-2 rounded"
              />
              <input
                type="text"
                name="subtitle"
                placeholder="Subtitle"
                value={formData.subtitle}
                onChange={handleChange}
                className="border p-2 rounded"
              />
            </div>

            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleChange}
              className="border p-2 rounded w-full mb-3"
              rows={3}
            ></textarea>

            <div className="mb-3">
              <label className="block text-sm mb-1">Slide Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="uploadImage"
              />
              <label
                htmlFor="uploadImage"
                className="flex items-center gap-2 border border-dashed p-3 cursor-pointer rounded justify-center"
              >
                <Upload className="w-4 h-4" /> Upload Image
              </label>
              {formData.image && (
                <img
                  src={formData.image}
                  alt="preview"
                  className="mt-2 h-28 object-cover rounded"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <input
                type="text"
                name="buttonText"
                placeholder="Button Text"
                value={formData.buttonText}
                onChange={handleChange}
                className="border p-2 rounded"
              />
              <input
                type="text"
                name="buttonLink"
                placeholder="Button Link"
                value={formData.buttonLink}
                onChange={handleChange}
                className="border p-2 rounded"
              />
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                {editingSlide ? "Update Slide" : "Add Slide"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProduct;
