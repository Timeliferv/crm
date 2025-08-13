// src/components/StatDetailsDialog.js
import React from 'react';
import { BarChart as RechartsBarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Modal from './Modal';
import { formatCurrency } from '../helpers';

const StatDetailsDialog = ({ isOpen, onClose, title, data, type }) => {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="max-w-2xl"
    >
      <div className="h-80">
        {type === 'ordersByStatus' && (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="status" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" />
              <Tooltip 
                cursor={{ fill: 'hsla(var(--primary-hue), var(--primary-saturation), var(--primary-lightness), 0.1)' }} 
                contentStyle={{ 
                    backgroundColor: 'var(--surface)', 
                    borderColor: 'var(--border)', 
                    color: 'var(--text-primary)' 
                }} 
              />
              <Legend />
              <Bar dataKey="count" name="Кількість" fill="var(--primary)" />
            </RechartsBarChart>
          </ResponsiveContainer>
        )}
        {type === 'monthlyRevenue' && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3' }} 
                contentStyle={{ 
                    backgroundColor: 'var(--surface)', 
                    borderColor: 'var(--border)', 
                    color: 'var(--text-primary)' 
                }} 
                formatter={(value) => formatCurrency(value)} 
              />
              <Legend />
              <Line type="monotone" dataKey="Дохід" stroke="var(--primary)" activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
        {type === 'list' && (
          <ul className="list-disc pl-5 space-y-2 text-text-primary">
            {data.map((item, index) => (
              <li key={index} className="text-base">
                {item.label}: <span className="font-semibold">{item.value}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
};

export default StatDetailsDialog;