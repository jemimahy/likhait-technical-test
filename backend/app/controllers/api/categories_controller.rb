class Api::CategoriesController < ApplicationController
  def index
    categories = Category
      .left_joins(:expenses)
      .group("categories.id")
      .order(:name)
      .select("categories.id, categories.name, COUNT(expenses.id) AS expenses_count")

    render json: categories.map { |category| format_category(category) }
  end

  def create
    category = Category.new(category_params)

    if category.save
      render json: format_category(category), status: :created
    else
      render json: { errors: category.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    category = Category.find(params[:id])

    if category.destroy
      head :no_content
    else
      render json: { errors: category.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def category_params
    params.require(:category).permit(:name)
  end

  def format_category(category)
    {
      id: category.id,
      name: category.name,
      expenses_count: category.try(:expenses_count).to_i
    }
  end
end
