import { useState } from 'react';
import { useFetch } from './api/useFetch';

export default function App() {

  const [queryMode, setQueryMode] = useState<'single' | 'join'>('single');


  const [file, setFile] = useState<string>('users.csv');
  const [select, setSelect] = useState<string>('');
  const [whereCol, setWhereCol] = useState<string>('');
  const [whereVal, setWhereVal] = useState<string>('');
  const [orderBy, setOrderBy] = useState<string>('');
  const [order, setOrder] = useState<string>('ASC');

  const [file1, setFile1] = useState<string>('users.csv');
  const [file2, setFile2] = useState<string>('orders.csv');
  const [on1, setOn1] = useState<string>('id');
  const [on2, setOn2] = useState<string>('user_id');
  const [joinSelect, setJoinSelect] = useState<string>('');

 const buildApiUrl = (): string => {
    const params = new URLSearchParams();

    if (queryMode === 'single') {
      if (file.trim()) params.append('file', file.trim());
      if (select.trim()) params.append('select', select.trim());
      if (whereCol.trim() && whereVal.trim()) {
        params.append('where_column', whereCol.trim());
        params.append('where_value', whereVal.trim());
      }
      if (orderBy.trim()) {
        params.append('order_by', orderBy.trim());
        params.append('order', order);
      }
      return `http://localhost:5000/api/data?${params.toString()}`;
    } 

    else {
      if (file1.trim()) params.append('file1', file1.trim());
      if (file2.trim()) params.append('file2', file2.trim());
      if (on1.trim()) params.append('on1', on1.trim());
      if (on2.trim()) params.append('on2', on2.trim());
      if (joinSelect.trim()) params.append('select', joinSelect.trim());
      return `http://localhost:5000/api/join?${params.toString()}`;
    }
  };

  const apiUrl = buildApiUrl();
  const { data, loading, error } = useFetch<Record<string, string>[]>(apiUrl);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-10 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header & Mode Switcher */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              MySelectQuery Engine
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {queryMode === 'single' ? 'Single File Query' : 'Two File JOIN Engine'}
            </p>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setQueryMode('single')}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-all ${
                queryMode === 'single' ? 'bg-white shadow text-slate-900' : 'text-slate-600'
              }`}
            >
              Single Query
            </button>
            <button
              onClick={() => setQueryMode('join')}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-all ${
                queryMode === 'join' ? 'bg-white shadow text-slate-900' : 'text-slate-600'
              }`}
            >
              JOIN Query
            </button>
          </div>
        </div>

        {queryMode === 'single' ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">
              Query Parameters
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">CSV File</label>
                <input
                  type="text"
                  value={file}
                  onChange={(e) => setFile(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Select Columns</label>
                <input
                  type="text"
                  placeholder="e.g., name,age"
                  value={select}
                  onChange={(e) => setSelect(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Where Column</label>
                <input
                  type="text"
                  placeholder="e.g., city"
                  value={whereCol}
                  onChange={(e) => setWhereCol(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Where Value</label>
                <input
                  type="text"
                  placeholder="e.g., Baku"
                  value={whereVal}
                  onChange={(e) => setWhereVal(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Order By</label>
                <input
                  type="text"
                  placeholder="e.g., age"
                  value={orderBy}
                  onChange={(e) => setOrderBy(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Sort Order</label>
                <select
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-white"
                >
                  <option value="ASC">Ascending (ASC)</option>
                  <option value="DESC">Descending (DESC)</option>
                </select>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">
              JOIN Parameters
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">File 1 (Primary)</label>
                <input
                  type="text"
                  value={file1}
                  onChange={(e) => setFile1(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">File 2 (Target)</label>
                <input
                  type="text"
                  value={file2}
                  onChange={(e) => setFile2(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">On Column (File 1)</label>
                <input
                  type="text"
                  placeholder="e.g., id"
                  value={on1}
                  onChange={(e) => setOn1(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">On Column (File 2)</label>
                <input
                  type="text"
                  placeholder="e.g., user_id"
                  value={on2}
                  onChange={(e) => setOn2(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Select Columns (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., name,item,price"
                  value={joinSelect}
                  onChange={(e) => setJoinSelect(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            </div>
          </div>
        )}

        <div className="bg-slate-900 text-slate-200 rounded-xl p-4 shadow-sm font-mono text-xs overflow-x-auto border border-slate-800">
          <span className="text-emerald-400 font-bold">GET</span> {apiUrl}
        </div>

        {!loading && !error && data && data.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100/75 border-b border-slate-200 text-slate-700 font-semibold uppercase text-xs tracking-wider">
                    {Object.keys(data[0]).map((colHeader) => (
                      <th key={colHeader} className="px-6 py-3">
                        {colHeader}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                      {Object.values(row).map((val, cellIdx) => (
                        <td key={cellIdx} className="px-6 py-4 whitespace-nowrap text-slate-600">
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}