require 'rails_helper'

RSpec.describe "Api::Categories", type: :request do
  describe "GET /api/categories" do
    let!(:food) { Category.create!(name: "Food") }
    let!(:transport) { Category.create!(name: "Transport") }
    let!(:supplies) { Category.create!(name: "Supplies") }

    it "returns all categories" do
      get "/api/categories"

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json.length).to eq(3)
      expect(json.map { |c| c["name"] }).to include("Food", "Transport", "Supplies")
    end

    it "returns categories in alphabetical order" do
      get "/api/categories"

      json = JSON.parse(response.body)
      expect(json.map { |c| c["name"] }).to eq([ "Food", "Supplies", "Transport" ])
    end

    it "includes expenses_count for each category" do
      Expense.create!(description: "Lunch", amount: 12.5, category: food, date: Date.current)

      get "/api/categories"

      json = JSON.parse(response.body)
      food_row = json.find { |category| category["name"] == "Food" }
      expect(food_row["expenses_count"]).to eq(1)
    end

  end

  describe "POST /api/categories" do
    it "creates a new category" do
      post "/api/categories", params: { category: { name: "Utilities" } }

      expect(response).to have_http_status(:created)
      expect(Category.find_by(name: "Utilities")).to be_present
    end

    it "rejects duplicate category names case-insensitively" do
      Category.create!(name: "Food")

      post "/api/categories", params: { category: { name: "food" } }

      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["errors"]).to include("Name has already been taken")
    end
  end

  describe "DELETE /api/categories/:id" do
    it "deletes category without expenses" do
      category = Category.create!(name: "Temporary")

      delete "/api/categories/#{category.id}"

      expect(response).to have_http_status(:no_content)
      expect(Category.exists?(category.id)).to be(false)
    end

    it "does not delete category with expenses" do
      category = Category.create!(name: "Protected")
      Expense.create!(description: "Protected expense", amount: 10.0, category: category, date: Date.current)

      delete "/api/categories/#{category.id}"

      expect(response).to have_http_status(:unprocessable_entity)
      expect(Category.exists?(category.id)).to be(true)
    end
  end
end
