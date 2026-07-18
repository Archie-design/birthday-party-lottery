import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

const MAX_NAME_LENGTH = 20;

/**
 * 中獎查詢 API
 *
 * 注意：資料表欄位名仍叫 ticket_no，但實際存放的是「中獎者姓名」。
 * （欄位沿用舊名以避免同時變更試算表同步腳本與資料表結構）
 *
 * 一位中獎者可能對應多筆中獎紀錄（同一人中多項獎），
 * 因此回傳的是獎品陣列，而非單筆結果。
 */
export async function POST(request: Request) {
  let name: unknown;

  try {
    ({ name } = await request.json());
  } catch {
    return NextResponse.json(
      { ok: false, message: '請求格式錯誤' },
      { status: 400 }
    );
  }

  if (typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json(
      { ok: false, message: '請輸入中獎者姓名' },
      { status: 400 }
    );
  }

  const winnerName = name.trim();

  if (winnerName.length > MAX_NAME_LENGTH) {
    return NextResponse.json(
      { ok: false, message: `姓名長度不可超過 ${MAX_NAME_LENGTH} 字` },
      { status: 400 }
    );
  }

  const supabase = createServerClient();

  // 精確比對：避免「王小」查出「王小明」「王小華」
  const { data, error } = await supabase
    .from('birthdayparty_prize_tickets')
    .select('ticket_no, prize_name, prize_area')
    .eq('ticket_no', winnerName);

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

  return NextResponse.json({ ok: true, name: winnerName, prizes });
}
