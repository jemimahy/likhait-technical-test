require 'rails_helper'

RSpec.describe Category, type: :model do
	it 'is invalid without a name' do
		category = Category.new(name: '   ')

		expect(category).not_to be_valid
		expect(category.errors[:name]).to include("can't be blank")
	end

	it 'does not allow duplicate names case-insensitively' do
		Category.create!(name: 'Food')
		category = Category.new(name: 'food')

		expect(category).not_to be_valid
		expect(category.errors[:name]).to include('has already been taken')
	end

	it 'normalizes name by trimming whitespace' do
		category = Category.create!(name: '  Travel  ')

		expect(category.name).to eq('Travel')
	end
end
