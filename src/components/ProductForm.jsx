import React from "react";
import "../App.css";

function ProductForm({ form, onChange, onSubmit, onCancel, isEditing }) {
  return (
    <div className="form-row">
      <input
        name="name"
        placeholder="Product Name"
        value={form.name}
        onChange={onChange}
      />
      <input
        name="price"
        type="number"
        placeholder="Price"
        value={form.price}
        onChange={onChange}
      />
      <input
        name="category"
        placeholder="Category"
        value={form.category}
        onChange={onChange}
      />
      <label className="inline-checkbox">
        <input
          name="inStock"
          type="checkbox"
          checked={form.inStock}
          onChange={onChange}
        />
        In stock
      </label>
      <button onClick={onSubmit}>{isEditing ? "Save" : "Add"}</button>
      {isEditing && (
        <button className="secondary" onClick={onCancel}>
          Cancel
        </button>
      )}
    </div>
  );
}

export default ProductForm;
