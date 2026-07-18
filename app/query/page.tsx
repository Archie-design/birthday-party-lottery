'use client';

import { useState } from 'react';

const MAX_NAME_LENGTH = 20;

interface Prize {
  prize?: string;
  area?: string;
}

interface Winner {
  name: string;
  prizes: Prize[];
}

export default function QueryPage() {
  const [name, setName] = useState('');
  const [winners, setWinners] = useState<Winner[]>([]);
  const [totalPrizes, setTotalPrizes] = useState(0);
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
    setWinners([]);
    setTotalPrizes(0);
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

      setWinners(data.winners || []);
      setTotalPrizes(data.totalPrizes || 0);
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
    setWinners([]);
    setTotalPrizes(0);
    setSearchedName('');
    setErrorMessage('');
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold mb-6">中獎查詢系統</h1>
      <p className="text-gray-600 mb-6">
        請輸入中獎者姓名查詢中獎結果。<br />
        可只輸入前幾個字，姓名開頭相符者都會列出。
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
      {searchedName && winners.length === 0 && (
        <div className="mt-6 p-6 bg-white rounded-xl shadow border text-center">
          <div className="text-lg font-semibold text-gray-700">
            「{searchedName}」
          </div>
          <div className="mt-2 text-red-600">查無中獎紀錄</div>
        </div>
      )}

      {/* 查詢結果（依姓名分組） */}
      {winners.length > 0 && (
        <div className="mt-6">
          <div className="mb-3 text-gray-700">
            找到 <span className="font-bold">{winners.length}</span> 位中獎者
            ，共 <span className="font-bold text-green-700">{totalPrizes}</span> 項獎品 🎉
          </div>

          {/* 多位同名前綴時提醒現場人員確認身分 */}
          {winners.length > 1 && (
            <div className="mb-4 p-3 bg-amber-50 text-amber-800 border border-amber-300 rounded-lg text-sm">
              查到多位姓名相近的中獎者，請確認領獎人身分後再發放獎品。
            </div>
          )}

          <div className="space-y-6">
            {winners.map((w) => (
              <div key={w.name} className="bg-white rounded-xl shadow border overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 border-b flex justify-between items-center">
                  <div className="text-lg font-bold text-gray-800">{w.name}</div>
                  <div className="text-sm text-gray-500">
                    共 {w.prizes.length} 項
                  </div>
                </div>

                <div className="divide-y">
                  {w.prizes.map((p, i) => (
                    <div key={i} className="p-4 flex justify-between items-center">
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
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
