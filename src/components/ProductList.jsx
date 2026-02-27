import React from "react";
import "../App.css";

function ProductList({ products, onDelete, onEdit }) {
  return (
    <div className="product-list">
      {products.map((p) => (
        <div key={p._id} className="product-card">
          <h3>{p.name}</h3>
          <p className="price">₹{p.price}</p>
          <p className="category">{p.category}</p>
          <p className={p.inStock ? "stock in" : "stock out"}>
            {p.inStock ? "In Stock" : "Out of Stock"}
          </p>
          <div className="card-buttons">
            <button onClick={() => onEdit(p)}>Edit</button>
            <button onClick={() => onDelete(p._id)} className="danger">
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProductList;
