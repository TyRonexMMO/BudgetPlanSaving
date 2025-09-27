import React, { useMemo, useState } from 'react';
import { Entry, Category, Plan, IncomeEntry } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import Header from './components/Header';
import SummaryCard from './components/SummaryCard';
import AddEntryForm from './components/AddEntryForm';
import HistoryList from './components/HistoryList';
import BudgetChart from './components/BudgetChart';
import DailyLogTable from './components/DailyLogTable';

export type CombinedEntry = (IncomeEntry & { entryType: 'income' }) | (Entry & { entryType: 'expense' });

const App: React.FC = () => {
    const [incomeEntries, setIncomeEntries] = useLocalStorage<IncomeEntry[]>('incomeEntries', []);
    const [entries, setEntries] = useLocalStorage<Entry[]>('budgetEntries', []);
    
    // State for filters
    const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const PLAN: Plan = useMemo(() => ({
        [Category.SAVINGS]: 0.85,
        [Category.FAMILY]: 0.10,
        [Category.PERSONAL]: 0.05,
    }), []);
    
    const totalIncome = useMemo(() => {
        return incomeEntries.reduce((sum, entry) => sum + entry.amount, 0);
    }, [incomeEntries]);

    const addIncome = (amount: number) => {
        if (amount > 0) {
            const newIncome: IncomeEntry = {
                id: Date.now(),
                amount,
                date: new Date().toISOString(),
            };
            setIncomeEntries(prev => [...prev, newIncome]);
        }
    };

    const addExpense = (newExpense: Omit<Entry, 'id' | 'type' | 'date'>) => {
        const expense: Entry = {
            ...newExpense,
            id: Date.now(),
            type: 'expense',
            date: new Date().toISOString(),
        };
        setEntries(prev => [...prev, expense]);
    };

    const budgetAllocation = useMemo(() => {
        return {
            [Category.SAVINGS]: totalIncome * PLAN[Category.SAVINGS],
            [Category.FAMILY]: totalIncome * PLAN[Category.FAMILY],
            [Category.PERSONAL]: totalIncome * PLAN[Category.PERSONAL],
        };
    }, [totalIncome, PLAN]);

    const totalSpent = useMemo(() => {
        return entries.reduce((acc, entry) => {
            if (!acc[entry.category]) {
                acc[entry.category] = 0;
            }
            acc[entry.category] += entry.amount;
            return acc;
        }, {} as Record<Category, number>);
    }, [entries]);

    const filteredEntries = useMemo((): CombinedEntry[] => {
        const incomesWithType: CombinedEntry[] = incomeEntries.map(e => ({ ...e, entryType: 'income' }));
        const expensesWithType: CombinedEntry[] = entries.map(e => ({ ...e, entryType: 'expense' }));

        const allEntries = [...incomesWithType, ...expensesWithType].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return allEntries.filter(entry => {
            if (filterType !== 'all' && entry.entryType !== filterType) {
                return false;
            }

            const entryDate = new Date(entry.date);
            entryDate.setHours(0, 0, 0, 0); 
            
            if (startDate) {
                const start = new Date(startDate);
                if (start > entryDate) return false;
            }
            
            if (endDate) {
                const end = new Date(endDate);
                if (end < entryDate) return false;
            }
            
            return true;
        });
    }, [incomeEntries, entries, filterType, startDate, endDate]);
    
    const chartData = useMemo(() => {
        return [
            {
                name: 'ផ្ទាល់ខ្លួន',
                'បានបែងចែក': budgetAllocation[Category.PERSONAL],
                'បានចំណាយ': totalSpent[Category.PERSONAL] || 0,
            },
            {
                name: 'គ្រួសារ',
                'បានបែងចែក': budgetAllocation[Category.FAMILY],
                'បានចំណាយ': totalSpent[Category.FAMILY] || 0,
            },
        ];
    }, [budgetAllocation, totalSpent]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    const handleExport = () => {
        if (filteredEntries.length === 0) {
            alert('មិនមានទិន្នន័យសម្រាប់នាំចេញទេ។');
            return;
        }

        const header = "Date,Type,Description,Category,Amount\n";
        const rows = filteredEntries.map(entry => {
            const description = entry.entryType === 'expense' ? `"${entry.description.replace(/"/g, '""')}"` : '';
            const category = entry.entryType === 'expense' ? entry.category : '';
            const row = [
                entry.date,
                entry.entryType,
                description,
                category,
                entry.amount
            ].join(',');
            return row;
        });

        const csvContent = header + rows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", `transaction_history_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            if (!text) {
                alert("ឯកសារ​ទទេ ឬ​មាន​បញ្ហា។");
                return;
            }

            try {
                const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
                if (lines.length <= 1) {
                    alert("មិនមានទិន្នន័យដើម្បីនាំចូលទេ។");
                    return;
                }

                const dataLines = lines.slice(1);
                const newIncomes: IncomeEntry[] = [];
                const newExpenses: Entry[] = [];

                dataLines.forEach((line, index) => {
                    const columns = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map(col => col.trim().replace(/^"|"$/g, '')) || [];
                    
                    if (columns.length !== 5) {
                        console.warn(`Skipping malformed row ${index + 2}: ${line}`);
                        return;
                    }

                    const [dateStr, type, description, categoryStr, amountStr] = columns;
                    const amount = parseFloat(amountStr);

                    if (isNaN(amount) || !dateStr || !type) {
                        console.warn(`Skipping invalid data in row ${index + 2}: ${line}`);
                        return;
                    }

                    const newId = Date.now() + index;

                    if (type.toLowerCase() === 'income') {
                        newIncomes.push({ id: newId, date: dateStr, amount: amount });
                    } else if (type.toLowerCase() === 'expense') {
                        const category = categoryStr === Category.PERSONAL || categoryStr === Category.FAMILY ? categoryStr : Category.PERSONAL;
                        newExpenses.push({
                            id: newId,
                            date: dateStr,
                            amount: amount,
                            description: description || 'Imported Expense',
                            category: category,
                            type: 'expense'
                        });
                    }
                });
                
                if (newIncomes.length > 0) setIncomeEntries(prev => [...prev, ...newIncomes]);
                if (newExpenses.length > 0) setEntries(prev => [...prev, ...newExpenses]);

                alert(`បាននាំចូលប្រតិបត្តិការចំនួន ${newIncomes.length + newExpenses.length} ដោយជោគជ័យ។`);
            
            } catch (error) {
                console.error("Error parsing CSV:", error);
                alert("ការនាំចូល CSV បរាជ័យ។ សូមពិនិត្យមើលទម្រង់ឯកសារ។");
            } finally {
                event.target.value = '';
            }
        };

        reader.onerror = () => {
             alert("Error reading file.");
             event.target.value = '';
        }

        reader.readAsText(file);
    };


    return (
        <div className="min-h-screen bg-neutral-100 font-times-new-roman text-neutral-800">
            <Header />
            <main className="container mx-auto p-4 md:p-8">
                <div className="mb-8 p-6 bg-white rounded-xl shadow-lg border border-neutral-200">
                    <h2 className="text-2xl font-battambang font-bold text-primary mb-4">ចំណូលសរុប</h2>
                    <p className="text-4xl font-bold text-neutral-900 mb-4">{formatCurrency(totalIncome)}</p>
                    <div className="flex items-center space-x-2">
                        <input
                            type="number"
                            placeholder="បញ្ចូលចំនួនចំណូល"
                            id="income-input"
                            aria-label="Add income amount"
                            className="flex-grow p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-secondary focus:border-secondary transition font-battambang"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    const amount = parseFloat((e.target as HTMLInputElement).value);
                                    if (!isNaN(amount)) {
                                        addIncome(amount);
                                        (e.target as HTMLInputElement).value = '';
                                    }
                                }
                            }}
                        />
                        <button
                            onClick={() => {
                                const input = document.getElementById('income-input') as HTMLInputElement;
                                if (input && input.value) {
                                     const amount = parseFloat(input.value);
                                     if (!isNaN(amount)) {
                                        addIncome(amount);
                                        input.value = '';
                                     }
                                }
                            }}
                            className="bg-secondary text-white font-bold py-2 px-4 rounded-md hover:bg-blue-600 transition-colors font-battambang"
                        >
                            បន្ថែម
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <SummaryCard
                        title="ចំណាយផ្ទាល់ខ្លួន (៥%)"
                        allocated={budgetAllocation[Category.PERSONAL]}
                        spent={totalSpent[Category.PERSONAL] || 0}
                        color="bg-yellow-400"
                    />
                    <SummaryCard
                        title="ជួយគ្រួសារ (១០%)"
                        allocated={budgetAllocation[Category.FAMILY]}
                        spent={totalSpent[Category.FAMILY] || 0}
                        color="bg-green-400"
                    />
                    <SummaryCard
                        title="សន្សំសម្រាប់អនាគត (៨៥%)"
                        allocated={budgetAllocation[Category.SAVINGS]}
                        spent={0}
                        color="bg-blue-400"
                        isSavings={true}
                    />
                </div>
                
                 <div className="mb-8 p-6 bg-white rounded-xl shadow-lg border border-neutral-200">
                    <h2 className="text-2xl font-battambang font-bold text-primary mb-4">ប្រវត្តិប្រតិបត្តិការ</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-4 bg-neutral-50 rounded-lg border">
                        <div>
                            <label htmlFor="filter-type" className="block text-sm font-medium text-neutral-700 mb-1 font-battambang">តម្រៀបតាមប្រភេទ</label>
                            <select id="filter-type" value={filterType} onChange={e => setFilterType(e.target.value as any)} className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-secondary bg-white font-battambang">
                                <option value="all">ទាំងអស់</option>
                                <option value="income">តែចំណូល</option>
                                <option value="expense">តែចំណាយ</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="start-date" className="block text-sm font-medium text-neutral-700 mb-1 font-battambang">ពីថ្ងៃ</label>
                            <input type="date" id="start-date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-secondary"/>
                        </div>
                        <div>
                            <label htmlFor="end-date" className="block text-sm font-medium text-neutral-700 mb-1 font-battambang">ដល់ថ្ងៃ</label>
                            <input type="date" id="end-date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-secondary"/>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4 my-4">
                        <button
                            onClick={handleExport}
                            className="w-full sm:w-auto flex-grow bg-green-600 text-white font-bold py-2 px-4 rounded-md hover:bg-green-700 transition-colors font-battambang"
                        >
                            នាំចេញជា CSV
                        </button>
                        <button
                            onClick={() => document.getElementById('csv-import-input')?.click()}
                            className="w-full sm:w-auto flex-grow bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-battambang"
                        >
                            នាំចូលពី CSV
                        </button>
                        <input
                            type="file"
                            id="csv-import-input"
                            accept=".csv"
                            onChange={handleImport}
                            className="hidden"
                        />
                    </div>

                     <DailyLogTable entries={filteredEntries} plan={PLAN} />
                </div>


                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <div className="p-6 bg-white rounded-xl shadow-lg border border-neutral-200">
                            <h2 className="text-2xl font-battambang font-bold text-primary mb-4">ទិដ្ឋភាពទូទៅនៃការចំណាយ</h2>
                            <BudgetChart data={chartData} />
                        </div>
                         <div className="p-6 bg-white rounded-xl shadow-lg border border-neutral-200">
                            <h2 className="text-2xl font-battambang font-bold text-primary mb-4">ការចំណាយថ្មីៗ</h2>
                            <HistoryList entries={entries} />
                        </div>
                    </div>
                    <div className="p-6 bg-white rounded-xl shadow-lg border border-neutral-200 h-fit">
                        <h2 className="text-2xl font-battambang font-bold text-primary mb-4">បន្ថែមការចំណាយប្រចាំថ្ងៃ</h2>
                        <AddEntryForm onAddExpense={addExpense} />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;