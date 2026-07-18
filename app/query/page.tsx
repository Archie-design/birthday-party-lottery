'use client';

import { useState } from 'react';

interface Prize {
  prize?: string;
  area?: string;
}

export default function QueryPage() {
  const [phone, setPhone] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [searchedPhone, setSearchedPhone] = useState(''); // 已查詢過的號碼（用於顯示空狀態）
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // 更新輸入框（含七碼驗證）
  function updateInput(rawValue: string) {
    const value = rawValue.replace(/\D/g, '').slice(0, 7);

    if (value.length > 0 && value.length < 7) {
      setFieldError('需為完整 7 碼');
    } else {
      setFieldError('');
    }

    setPhone(value);
  }

  // 查詢
  async function query() {
    setErrorMessage('');
    setPrizes([]);
    setSearchedPhone('');

    if (phone.length !== 7) {
      setErrorMessage('請輸入完整的手機末 7 碼再查詢');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || '查詢失敗');

      setPrizes(data.prizes || []);
      setSearchedPhone(data.phone || phone);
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
    setPhone('');
    setFieldError('');
    setPrizes([]);
    setSearchedPhone('');
    setErrorMessage('');
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold mb-6">中獎查詢系統</h1>
      <p className="text-gray-600 mb-6">
        請輸入您的手機號碼末 7 碼查詢中獎結果。<br />
        若中多項獎品，將一次列出全部。
      </p>

      {/* 輸入欄位 */}
      <div className="max-w-xs">
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
          手機末 7 碼
        </label>
        <input
          id="phone"
          value={phone}
          maxLength={7}
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="例如 9123456"
          autoComplete="off"
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? 'phone-error' : undefined}
          className={`w-full p-3 border rounded-lg shadow-sm text-center text-xl tracking-widest focus:outline-none focus:ring-2 ${fieldError
            ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
            : 'focus:ring-blue-500 focus:border-blue-500'
            }`}
          onChange={(e) => updateInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') query();
          }}
        />

        {fieldError && (
          <p id="phone-error" className="mt-1 text-sm text-red-600">
            {fieldError}
          </p>
        )}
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
      {searchedPhone && prizes.length === 0 && (
        <div className="mt-6 p-6 bg-white rounded-xl shadow border text-center">
          <div className="text-lg font-semibold text-gray-700">
            手機末 7 碼 {searchedPhone}
          </div>
          <div className="mt-2 text-red-600">查無中獎紀錄</div>
        </div>
      )}

      {/* 查詢結果 */}
      {prizes.length > 0 && (
        <div className="mt-6">
          <div className="mb-3 text-gray-700">
            手機末 7 碼 <span className="font-bold">{searchedPhone}</span>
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
