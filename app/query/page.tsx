'use client';

import { useState } from 'react';

const MAX_NAME_LENGTH = 20;

interface Prize {
  prize?: string;
  area?: string;
}

export default function QueryPage() {
  const [name, setName] = useState('');
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [searchedName, setSearchedName] = useState(''); // 已查詢過的姓名（用於顯示空狀態）
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // 更新輸入框（僅限制長度，不過濾字元）
  function updateInput(rawValue: string) {
    setName(rawValue.slice(0, MAX_NAME_LENGTH));
  }

  // 查詢
  async function query() {
    setErrorMessage('');
    setPrizes([]);
    setSearchedName('');

    const trimmed = name.trim();

    if (!trimmed) {
      setErrorMessage('請輸入中獎者姓名再查詢');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || '查詢失敗');

      setPrizes(data.prizes || []);
      setSearchedName(data.name || trimmed);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message || '查詢時發生錯誤');
      } else {
        setErrorMessage('查詢時發生錯誤');
      }
    }

    setLoading(false);
  }

  // 清除
  function clearAll() {
    setName('');
    setPrizes([]);
    setSearchedName('');
    setErrorMessage('');
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold mb-6">中獎查詢系統</h1>
      <p className="text-gray-600 mb-6">
        請輸入中獎者姓名查詢中獎結果。<br />
        若中多項獎品，將一次列出全部。
      </p>

      {/* 輸入欄位 */}
      <div className="max-w-xs">
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          中獎者姓名
        </label>
        <input
          id="name"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          placeholder="例如 王小明"
          autoComplete="off"
          className="w-full p-3 border rounded-lg shadow-sm text-center text-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          onChange={(e) => updateInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') query();
          }}
        />
      </div>

      {/* 按鈕列 */}
      <div className="flex gap-4 mt-6">
        <button
          onClick={query}
          disabled={loading}
          className={`bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow hover:bg-blue-700 transition ${loading ? 'opacity-60 cursor-not-allowed' : ''
            }`}
        >
          {loading ? '查詢中…' : '查詢'}
        </button>

        <button
          onClick={clearAll}
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-6 rounded-lg shadow"
        >
          清除
        </button>
      </div>

      {/* 錯誤訊息 */}
      {errorMessage && (
        <div className="mt-6 p-4 bg-red-100 text-red-700 border border-red-300 rounded-lg">
          {errorMessage}
        </div>
      )}

      {/* 查無中獎紀錄 */}
      {searchedName && prizes.length === 0 && (
        <div className="mt-6 p-6 bg-white rounded-xl shadow border text-center">
          <div className="text-lg font-semibold text-gray-700">
            中獎者 {searchedName}
          </div>
          <div className="mt-2 text-red-600">查無中獎紀錄</div>
        </div>
      )}

      {/* 查詢結果 */}
      {prizes.length > 0 && (
        <div className="mt-6">
          <div className="mb-3 text-gray-700">
            中獎者 <span className="font-bold">{searchedName}</span>
            ，共中 <span className="font-bold text-green-700">{prizes.length}</span> 項獎品 🎉
          </div>

          <div className="space-y-4">
            {prizes.map((p, i) => (
              <div
                key={i}
                className="p-4 bg-white rounded-xl shadow border flex justify-between items-center"
              >
                <div>
                  <div className="text-xs text-gray-500 mb-1">獎品</div>
                  <div className="text-lg font-semibold text-green-700">
                    {p.prize || '—'}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs text-gray-500 mb-1">兌獎狀態</div>
                  <div className="text-lg text-gray-700">
                    {p.area && p.area !== '-' ? p.area : '—'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
