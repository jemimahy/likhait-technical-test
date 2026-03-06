require 'rails_helper'

RSpec.describe Expense, type: :model do
  let(:category) { Category.create!(name: "Food") }

  it "is valid with today's date" do
    expense = Expense.new(
      description: "Lunch",
      amount: 12.50,
      category: category,
      date: Date.current
    )

    expect(expense).to be_valid
  end

  it "is valid with a past date" do
    expense = Expense.new(
      description: "Coffee",
      amount: 5.25,
      category: category,
      date: Date.current - 1.day
    )

    expect(expense).to be_valid
  end

  it "is invalid with a future date" do
    expense = Expense.new(
      description: "Groceries",
      amount: 40.00,
      category: category,
      date: Date.current + 1.day
    )

    expect(expense).not_to be_valid
    expect(expense.errors[:date]).to include("cannot be in the future. Please choose today or a past date")
  end
end
