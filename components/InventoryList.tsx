import React from 'react';
import { ComponentItem } from '../types';
import { Cpu, Zap, PenTool, CheckCircle, Circle } from 'lucide-react';

interface Props {
  items: ComponentItem[];
  toggleItem: (id: string) => void;
}

const InventoryList: React.FC<Props> = ({ items, toggleItem }) => {
  const electronics = items.filter(i => i.category === 'electronics');
  const power = items.filter(i => i.category === 'power');
  const mechanical = items.filter(i => i.category === 'mechanical');

  const renderSection = (title: string, list: ComponentItem[], icon: React.ReactNode) => (
    <div className="mb-6 bg-white rounded-xl shadow-sm border border-emerald-100 overflow-hidden">
      <div className="bg-emerald-50 px-4 py-3 border-b border-emerald-100 flex items-center gap-2">
        {icon}
        <h3 className="font-bold text-emerald-800">{title}</h3>
      </div>
      <div className="p-2">
        {list.map((item) => (
          <div 
            key={item.id} 
            onClick={() => toggleItem(item.id)}
            className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all ${item.checked ? 'bg-gray-50 opacity-60' : 'hover:bg-emerald-50/50'}`}
          >
            <div className={`mt-1 ${item.checked ? 'text-emerald-500' : 'text-gray-300'}`}>
              {item.checked ? <CheckCircle size={20} /> : <Circle size={20} />}
            </div>
            <div>
              <div className={`font-medium ${item.checked ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                {item.name}
              </div>
              {item.description && (
                <div className="text-sm text-gray-500 mt-1">{item.description}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">רשימת רכיבים</h2>
      {renderSection('אלקטרוניקה ובקרה', electronics, <Cpu className="text-emerald-600" size={20} />)}
      {renderSection('חשמל וכוח', power, <Zap className="text-yellow-600" size={20} />)}
      {renderSection('מכניקה ושונות', mechanical, <PenTool className="text-blue-600" size={20} />)}
    </div>
  );
};

export default InventoryList;