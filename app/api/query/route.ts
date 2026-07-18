import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

const MAX_NAME_LENGTH = 20;

interface Prize {
  prize: string | null;
  area: string | null;
}

/** 跳脫 LIKE 萬用字元，避免使用者輸入的 % 或 _ 被當成語法 */
function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, m => `\\${m}`);
}

/**
 * 中獎查詢 API
 *
 * 注意：資料表欄位名仍叫 ticket_no，但實際存放的是「中獎者姓名」。
 * （欄位沿用舊名以避免同時變更試算表同步腳本與資料表結構）
 *
 * 採前綴比對：輸入「王小明」可查到「王小明」「王小明1」「王小明2」。
 * 結果依姓名分組，每位中獎者可有多項獎品（含重複獎品）。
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

  // 前綴比對：輸入「王小明」可查到「王小明」「王小明1」「王小明2」
  // 用 escapeLike 避免使用者輸入的 % 或 _ 被當成萬用字元
  const { data, error } = await supabase
    .from('birthdayparty_prize_tickets')
    .select('ticket_no, prize_name, prize_area')
    .ilike('ticket_no', `${escapeLike(winnerName)}%`)
    .order('ticket_no');

  if (error) {
    return NextResponse.json(
      { ok: false, message: error.message },
      { status: 500 }
    );
  }

  // 依姓名分組：可能查到多位同前綴的中獎者（王小明1、王小明2）
  // 同一人也可能中多項獎（含重複獎品），因此獎品用陣列收集
  const grouped = new Map<string, { name: string; prizes: Prize[] }>();

  for (const row of data ?? []) {
    const name = row.ticket_no ?? '';
    let entry = grouped.get(name);
    if (!entry) {
      entry = { name, prizes: [] };
      grouped.set(name, entry);
    }
    entry.prizes.push({ prize: row.prize_name, area: row.prize_area });
  }

  const winners = [...grouped.values()];
  const totalPrizes = winners.reduce((sum, w) => sum + w.prizes.length, 0);

  return NextResponse.json({
    ok: true,
    name: winnerName,
    winners,
    totalPrizes,
  });
}
