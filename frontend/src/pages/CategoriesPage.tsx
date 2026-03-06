import React, { useEffect, useState } from "react";
import { fetchCategories, createCategory, deleteCategory, Category } from "../services/api";
import { Button, Modal, TextField } from "../vibes";
import { COLORS } from "../constants/colors";
import { getCategoryEmoji } from "../constants/categoryEmojis";
import { ConfirmDeleteModal } from "../components/ConfirmDeleteModal";

const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const pageStyle: React.CSSProperties = {
    padding: "48px 64px",
    minHeight: "100vh",
    background: COLORS.secondary.s01,
  };

  const headerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "24px",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "40px",
    fontWeight: 700,
    color: COLORS.secondary.s10,
    margin: 0,
  };

  const listStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  };

  const listItemStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px",
    borderRadius: "8px",
    background: COLORS.background.main,
    border: `1px solid ${COLORS.secondary.s04}`,
  };

  const categoryInfoStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  };

  const categoryTextStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  };

  const emojiStyle: React.CSSProperties = {
    fontSize: "20px",
    lineHeight: 1,
  };

  const categoryMetaStyle: React.CSSProperties = {
    fontSize: "14px",
    color: COLORS.secondary.s08,
  };

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await fetchCategories();
      setCategories(data);
    } catch (loadError) {
      console.error("Error fetching categories:", loadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openModal = () => {
    setError("");
    setNewCategoryName("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setError("");
    setNewCategoryName("");
    setIsModalOpen(false);
  };

  const handleCreateCategory = async (event: React.FormEvent) => {
    event.preventDefault();

    const name = newCategoryName.trim();
    if (!name) {
      setError("Category name is required");
      return;
    }

    if (categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
      setError("Category already exists");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      await createCategory(name);
      closeModal();
      await loadCategories();
    } catch (createError) {
      console.error("Error creating category:", createError);
      setError("Failed to create category");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    if (category.expenses_count > 0) {
      return;
    }

    setDeletingCategory(category);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteCategory = async () => {
    if (!deletingCategory) {
      return;
    }

    try {
      await deleteCategory(deletingCategory.id);
      setIsDeleteModalOpen(false);
      setDeletingCategory(null);
      await loadCategories();
    } catch (deleteError) {
      console.error("Error deleting category:", deleteError);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Categories</h1>
        <Button variant="primary" onClick={openModal}>
          Add Category
        </Button>
      </div>

      {loading ? (
        <div style={{ color: COLORS.secondary.s08 }}>Loading...</div>
      ) : (
        <div style={listStyle}>
          {categories.map((category) => (
            <div key={category.id} style={listItemStyle}>
              <div style={categoryInfoStyle}>
                <span style={emojiStyle}>
                  {getCategoryEmoji(category.name)}
                </span>
                <div style={categoryTextStyle}>
                  <span>{category.name}</span>
                  <span style={categoryMetaStyle}>
                    {category.expenses_count} expense
                    {category.expenses_count === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
              <Button
                variant="danger"
                size="small"
                disabled={category.expenses_count > 0}
                title={
                  category.expenses_count > 0
                    ? "Cannot remove a category that has expenses"
                    : "Remove category"
                }
                onClick={() => handleDeleteCategory(category)}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        title="Delete Category"
        message="Are you sure you want to delete this category?"
        details={
          deletingCategory ? (
            <>
              <strong>{deletingCategory.name}</strong> - {deletingCategory.expenses_count} expense
              {deletingCategory.expenses_count === 1 ? "" : "s"}
            </>
          ) : undefined
        }
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingCategory(null);
        }}
        onConfirm={confirmDeleteCategory}
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title="Add New Category">
        <form
          onSubmit={handleCreateCategory}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <TextField
            label="Category Name"
            type="text"
            placeholder="Enter category name"
            value={newCategoryName}
            onChange={(e) => {
              setNewCategoryName(e.target.value);
              if (error) {
                setError("");
              }
            }}
            error={error}
            fullWidth
            required
          />
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Category"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={closeModal}
              disabled={isSaving}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CategoriesPage;
