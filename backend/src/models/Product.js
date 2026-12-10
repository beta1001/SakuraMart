const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    japaneseName: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, default: 25 },
    rating: { type: Number, default: 4.5 },
    description: { type: String, required: true },
    image: { type: String, required: true },
    featured: { type: Boolean, default: false },
    origin: { type: String, default: 'Kyoto, Japan' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
