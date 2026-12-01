export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const {
      name,
      phone,
      memo,
      address,
      dongNm,
      floorName,
      currentUseLabel,
      targetUseLabel,
      targetArea,
      summary,
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: '성함과 연락처는 필수 입력 항목입니다.' });
    }

    const tasks = [];

    // 1. Slack 웹훅 실시간 알림 발송
    if (process.env.SLACK_WEBHOOK_URL) {
      const slackPayload = {
        text: `🏗️ *[신규 용도변경 검토 상담 신청]*`,
        blocks: [
          {
            type: 'header',
            text: { type: 'plain_text', text: '🏗️ 신규 건축물 용도변경 상담 신청' },
          },
          {
            type: 'section',
            fields: [
              { type: 'mrkdwn', text: `*신청자:*\n${name} (${phone})` },
              { type: 'mrkdwn', text: `*대상 위치:*\n${address} ${dongNm} ${floorName}` },
              {
                type: 'mrkdwn',
                text: `*용도 변경:*\n${currentUseLabel} ➔ *${targetUseLabel}* (${targetArea}㎡)`,
              },
              {
                type: 'mrkdwn',
                text: `*1차 판정 결과:*\n[${summary?.permitType}] 🟢${summary?.pass} / 🟡${summary?.caution} / 🔴${summary?.fail}`,
              },
            ],
          },
          {
            type: 'section',
            text: { type: 'mrkdwn', text: `*추가 문의사항:*\n${memo || '없음'}` },
          },
        ],
      };

      tasks.push(
        fetch(process.env.SLACK_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(slackPayload),
        })
      );
    }

    // 2. Supabase 데이터베이스 저장 (consult_leads 테이블)
    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      tasks.push(
        fetch(`${process.env.SUPABASE_URL}/rest/v1/consult_leads`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: process.env.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({
            client_name: name,
            client_phone: phone,
            memo,
            address,
            dong_name: dongNm,
            floor_name: floorName,
            current_use: currentUseLabel,
            target_use: targetUseLabel,
            target_area: Number(targetArea),
            review_summary: summary,
          }),
        })
      );
    }

    await Promise.allSettled(tasks);

    return res.status(200).json({
      success: true,
      message: '상담 신청이 정상 접수되었습니다.',
    });
  } catch (error) {
    console.error('Consult API Error:', error);
    return res.status(500).json({ error: '상담 접수 처리 중 오류가 발생했습니다.' });
  }
}