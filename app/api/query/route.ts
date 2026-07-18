import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

/**
 * 中獎查詢 API
 *
 * 注意：資料表欄位名仍叫 ticket_no，但實際存放的是「手機末七碼」。
 * （欄位沿用舊名以避免同時變更試算表同步腳本與資料表結構）
 *
 * 一個手機末七碼可能對應多筆中獎紀錄（同一人中多項獎），
 * 因此回傳的是獎品陣列，而非單筆結果。
 */
export async function POST(request: Request) {
  let phone: unknown;

  try {
    ({ phone } = await request.json());
  } catch {
    return NextResponse.json(
      { ok: false, message: '請求格式錯誤' },
      { status: 400 }
    );
  }

  if (typeof phone !== 'string' || !/^\d{7}$/.test(phone.trim())) {
    return NextResponse.json(
      { ok: false, message: '請輸入手機末 7 碼（數字）' },
      { status: 400 }
    );
  }

  const phoneLast7 = phone.trim();
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from('birthdayparty_prize_tickets')
    .select('ticket_no, prize_name, prize_area')
    .eq('ticket_no', phoneLast7);

  if (error) {
    return NextResponse.json(
      { ok: false, message: error.message },
      { status: 500 }
    );
  }

  // 同一人可能中多項獎 → 全部收集，不用 Map 覆蓋
  const prizes = (data ?? []).map(row => ({
    prize: row.prize_name,
    area: row.prize_area,
  }));

  return NextResponse.json({ ok: true, phone: phoneLast7, prizes });
}
