export enum Category {
    PERSONAL = 'Personal',
    FAMILY = 'Family',
    SAVINGS = 'Savings',
}

export interface Entry {
    id: number;
    amount: number;
    description: string;
    category: Category.PERSONAL | Category.FAMILY;
    type: 'expense';
    date: string;
}

export interface IncomeEntry {
    id: number;
    amount: number;
    date: string;
}

export interface Plan {
    [Category.SAVINGS]: number;
    [Category.FAMILY]: number;
    [Category.PERSONAL]: number;
}
