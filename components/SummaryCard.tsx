import React from 'react';

interface SummaryCardProps {
    title: string;
    allocated: number;
    spent: number;
    color: string;
    isSavings?: boolean;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, allocated, spent, color, isSavings = false }) => {
    const remaining = allocated - spent;
    const percentage = allocated > 0 ? (spent / allocated) * 100 : 0;
    
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-neutral-200 transition-transform hover:scale-105">
            <h3 className="font-battambang text-lg font-bold text-primary mb-2">{title}</h3>
            <p className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-4">{formatCurrency(allocated)}</p>
            
            <div className="space-y-2 text-sm font-battambang">
                {isSavings ? (
                    <div className="flex justify-between">
                        <span className="text-neutral-600">សន្សំបានសរុប</span>
                        <span className="font-semibold text-blue-600 font-times-new-roman">{formatCurrency(allocated)}</span>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-between">
                            <span className="text-neutral-600">បានចំណាយ</span>
                            <span className="font-semibold text-red-600 font-times-new-roman">{formatCurrency(spent)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-neutral-600">នៅសល់</span>
                            <span className={`font-semibold font-times-new-roman ${remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(remaining)}</span>
                        </div>

                        <div className="w-full bg-neutral-200 rounded-full h-2.5 mt-4">
                            <div
                                className={`${color} h-2.5 rounded-full`}
                                style={{ width: `${Math.min(percentage, 100)}%` }}
                            ></div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default SummaryCard;