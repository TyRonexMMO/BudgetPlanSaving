import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ChartData {
    name: string;
    ['បានបែងចែក']: number;
    ['បានចំណាយ']: number;
}

interface BudgetChartProps {
    data: ChartData[];
}

const BudgetChart: React.FC<BudgetChartProps> = ({ data }) => {
    
    const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

    return (
        <div style={{ width: '100%', height: 300 }} className="font-battambang">
            <ResponsiveContainer>
                <BarChart
                    data={data}
                    margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis tickFormatter={formatCurrency} style={{ fontFamily: 'Times New Roman' }}/>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="បានបែងចែក" fill="#3B82F6" />
                    <Bar dataKey="បានចំណាយ" fill="#EF4444" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default BudgetChart;
