import React from 'react';
import { Entry, Category } from '../types';

interface HistoryListProps {
    entries: Entry[];
}

const HistoryList: React.FC<HistoryListProps> = ({ entries }) => {

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('km-KH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    const categoryToKhmer: Record<Category.PERSONAL | Category.FAMILY, string> = {
        [Category.PERSONAL]: 'ផ្ទាល់ខ្លួន',
        [Category.FAMILY]: 'គ្រួសារ'
    };

    const categoryColor: Record<Category.PERSONAL | Category.FAMILY, string> = {
        [Category.PERSONAL]: 'bg-yellow-100 text-yellow-800',
        [Category.FAMILY]: 'bg-green-100 text-green-800'
    };

    if (entries.length === 0) {
        return <p className="text-center text-neutral-500 py-4 font-battambang">មិនទាន់មានការចំណាយណាមួយត្រូវបានកត់ត្រាទេ។</p>;
    }

    return (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-2 font-battambang">
            {[...entries].reverse().map(entry => (
                <div key={entry.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                    <div>
                        <p className="font-semibold text-neutral-800">{entry.description}</p>
                        <p className="text-xs text-neutral-500 font-times-new-roman">{formatDate(entry.date)}</p>
                    </div>
                    <div className="text-right">
                         <p className="font-bold text-red-600 font-times-new-roman">{formatCurrency(entry.amount)}</p>
                         <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${categoryColor[entry.category]}`}>{categoryToKhmer[entry.category]}</span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default HistoryList;
