import React, { useState } from 'react';
import { Category } from '../types';

interface AddEntryFormProps {
    onAddExpense: (newExpense: { amount: number; description: string; category: Category.PERSONAL | Category.FAMILY }) => void;
}

const categoryToKhmer: Record<Category.PERSONAL | Category.FAMILY, string> = {
    [Category.PERSONAL]: 'ផ្ទាល់ខ្លួន',
    [Category.FAMILY]: 'គ្រួសារ'
};


const AddEntryForm: React.FC<AddEntryFormProps> = ({ onAddExpense }) => {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState<Category.PERSONAL | Category.FAMILY>(Category.PERSONAL);
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            setError('សូម​បញ្ចូល​ចំនួន​ទឹកប្រាក់​ដែល​ត្រឹមត្រូវ។');
            return;
        }
        if (!description.trim()) {
            setError('សូម​បញ្ចូល​ការពិពណ៌នា។');
            return;
        }

        onAddExpense({ amount: numAmount, description, category });
        setAmount('');
        setDescription('');
        setCategory(Category.PERSONAL);
        setError('');
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 font-battambang">
            <div>
                <label htmlFor="amount" className="block text-sm font-medium text-neutral-700 mb-1">ចំនួនទឹកប្រាក់</label>
                <input
                    type="number"
                    id="amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-secondary focus:border-secondary transition font-times-new-roman"
                />
            </div>
            <div>
                <label htmlFor="description" className="block text-sm font-medium text-neutral-700 mb-1">ការពិពណ៌នា</label>
                <input
                    type="text"
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="ឧ. ទិញ​ម្ហូប"
                    className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-secondary focus:border-secondary transition"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">ប្រភេទ</label>
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category.PERSONAL | Category.FAMILY)}
                    className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-secondary focus:border-secondary transition bg-white"
                >
                    <option value={Category.PERSONAL}>{categoryToKhmer[Category.PERSONAL]}</option>
                    <option value={Category.FAMILY}>{categoryToKhmer[Category.FAMILY]}</option>
                </select>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
                type="submit"
                className="w-full bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-blue-800 transition-colors"
            >
                បន្ថែមការចំណាយ
            </button>
        </form>
    );
};

export default AddEntryForm;
