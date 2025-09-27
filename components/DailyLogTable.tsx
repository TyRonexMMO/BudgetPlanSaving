import React, { useMemo, useState } from 'react';
import { Category, Plan } from '../types';
import { CombinedEntry } from '../App';

interface DailyLogTableProps {
    entries: CombinedEntry[];
    plan: Plan;
}

const categoryToKhmer: Record<Category.PERSONAL | Category.FAMILY, string> = {
    [Category.PERSONAL]: 'ផ្ទាល់ខ្លួន',
    [Category.FAMILY]: 'គ្រួសារ'
};

const categoryColor: Record<Category.PERSONAL | Category.FAMILY, string> = {
    [Category.PERSONAL]: 'bg-yellow-100 text-yellow-800',
    [Category.FAMILY]: 'bg-green-100 text-green-800'
};


const DailyLogTable: React.FC<DailyLogTableProps> = ({ entries, plan }) => {
    const [collapsedDays, setCollapsedDays] = useState<Set<string>>(new Set());

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('km-KH', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };
    
    const formatTime = (dateString: string) => {
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };
    
    const groupedEntries = useMemo(() => {
        return entries.reduce((acc, entry) => {
            const date = new Date(entry.date).toISOString().split('T')[0];
            if (!acc[date]) {
                acc[date] = [];
            }
            acc[date].push(entry);
            return acc;
        }, {} as Record<string, CombinedEntry[]>);
    }, [entries]);

    const sortedDays = useMemo(() => {
        return Object.keys(groupedEntries).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    }, [groupedEntries]);

    const toggleDay = (date: string) => {
        setCollapsedDays(prev => {
            const newSet = new Set(prev);
            if (newSet.has(date)) {
                newSet.delete(date);
            } else {
                newSet.add(date);
            }
            return newSet;
        });
    };

    if (entries.length === 0) {
        return <p className="text-center text-neutral-500 py-4 font-battambang">មិនមានទិន្នន័យសម្រាប់បង្ហាញជាមួយនឹងតម្រងបច្ចុប្បន្នទេ។</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white font-battambang">
                <thead className="bg-neutral-50">
                    <tr>
                        <th className="py-2 px-2 md:py-3 md:px-4 text-left text-sm font-bold text-primary uppercase tracking-wider">កាលបរិច្ឆេទ</th>
                        <th className="py-2 px-2 md:py-3 md:px-4 text-left text-sm font-bold text-primary uppercase tracking-wider">ប្រតិបត្តិការ</th>
                        <th className="py-2 px-2 md:py-3 md:px-4 text-right text-sm font-bold text-primary uppercase tracking-wider">ចំនួនទឹកប្រាក់</th>
                        <th className="py-2 px-2 md:py-3 md:px-4 text-right text-sm font-bold text-primary uppercase tracking-wider">ផ្ទាល់ខ្លួន (៥%)</th>
                        <th className="py-2 px-2 md:py-3 md:px-4 text-right text-sm font-bold text-primary uppercase tracking-wider">គ្រួសារ (១០%)</th>
                        <th className="py-2 px-2 md:py-3 md:px-4 text-right text-sm font-bold text-primary uppercase tracking-wider">សន្សំ (៨៥%)</th>
                    </tr>
                </thead>
                <tbody className="text-sm">
                    {sortedDays.map(date => {
                        const dayEntries = groupedEntries[date];
                        const isCollapsed = collapsedDays.has(date);

                        const dailyIncome = dayEntries
                            .filter(e => e.entryType === 'income')
                            .reduce((sum, e) => sum + e.amount, 0);
                        const dailyExpenses = dayEntries
                            .filter(e => e.entryType === 'expense')
                            .reduce((sum, e) => sum + e.amount, 0);
                        const net = dailyIncome - dailyExpenses;

                        return (
                            <React.Fragment key={date}>
                                <tr 
                                    className="bg-neutral-100 border-b-2 border-t-2 border-neutral-200 cursor-pointer hover:bg-neutral-200 transition-colors"
                                    onClick={() => toggleDay(date)}
                                >
                                    <td className="py-2 px-2 md:py-3 md:px-4 font-bold text-neutral-800">
                                        <div className="flex items-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-neutral-600 transition-transform transform ${isCollapsed ? '-rotate-90' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                            <span className="font-times-new-roman ml-2">{formatDate(date)}</span>
                                        </div>
                                    </td>
                                    <td colSpan={2} className="py-2 px-2 md:py-3 md:px-4 font-battambang text-sm">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2">
                                            <div>
                                                <span className="font-semibold">ចំណូល:</span> <span className="font-times-new-roman text-green-600 font-bold">{formatCurrency(dailyIncome)}</span>
                                            </div>
                                            <span className="hidden sm:inline mx-2 text-neutral-400">|</span>
                                            <div>
                                                <span className="font-semibold">ចំណាយ:</span> <span className="font-times-new-roman text-red-600 font-bold">{formatCurrency(dailyExpenses)}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td colSpan={3} className="py-2 px-2 md:py-3 md:px-4 text-right font-battambang font-bold text-base md:text-lg">
                                        <div className="flex flex-col sm:flex-row sm:justify-end sm:items-center">
                                            <span className="whitespace-nowrap">សរុបប្រចាំថ្ងៃ:</span>
                                            <span className={`font-times-new-roman sm:ml-2 ${net >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                                                {formatCurrency(net)}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                                {!isCollapsed && dayEntries.map(entry => {
                                    const isIncome = entry.entryType === 'income';
                                    return (
                                        <tr key={`${entry.entryType}-${entry.id}`} className="hover:bg-neutral-50 border-b border-neutral-200 last:border-b-0">
                                            <td className="py-2 px-2 md:py-4 md:px-4 whitespace-nowrap font-times-new-roman text-neutral-600 pl-4 md:pl-10">{formatTime(entry.date)}</td>
                                            <td className="py-2 px-2 md:py-4 md:px-4">
                                                <p className="font-semibold text-neutral-800">{isIncome ? 'ចំណូលបន្ថែម' : entry.description}</p>
                                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isIncome ? 'bg-blue-100 text-blue-800' : categoryColor[entry.category]}`}>
                                                    {isIncome ? 'ចំណូល' : categoryToKhmer[entry.category]}
                                                </span>
                                            </td>
                                            <td className={`py-2 px-2 md:py-4 md:px-4 whitespace-nowrap text-right font-times-new-roman font-bold ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                                                {isIncome ? `+${formatCurrency(entry.amount)}` : `-${formatCurrency(entry.amount)}`}
                                            </td>
                                            <td className="py-2 px-2 md:py-4 md:px-4 whitespace-nowrap text-right font-times-new-roman text-neutral-700">
                                                {isIncome ? formatCurrency(entry.amount * plan[Category.PERSONAL]) : '—'}
                                            </td>
                                            <td className="py-2 px-2 md:py-4 md:px-4 whitespace-nowrap text-right font-times-new-roman text-neutral-700">
                                                {isIncome ? formatCurrency(entry.amount * plan[Category.FAMILY]) : '—'}
                                            </td>
                                            <td className="py-2 px-2 md:py-4 md:px-4 whitespace-nowrap text-right font-times-new-roman text-neutral-700">
                                                {isIncome ? formatCurrency(entry.amount * plan[Category.SAVINGS]) : '—'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </React.Fragment>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default DailyLogTable;