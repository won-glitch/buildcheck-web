export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  const {
    name = '',
    phone = '',
    memo = '',
    address = '',
    dongNm = '',
    floorName = '',
    currentUseLabel = '',
    targetUseLabel = '',
    targetArea = '',
    summary = {},
  } = req.body || {};

  if (!name.trim() || !phone.trim()) {
    return res.status(400).json({ error: '성함과 연락처는 필수입니다.' });
  }

  if (!webhookUrl) {
    return res.status(500).json({
      error: '서버에 SLACK_WEBHOOK_URL 환경변수가 설정되지 않았습니다.',
    });
  }

  const slackPayload = {
    text: `[용도변경 상세검토 문의] ${name} (${phone}) - ${address}`,
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '🏗️ 새 건축사 상세검토 문의가 접수되었습니다',
        },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*신청자:*\n${name}` },
          { type: 'mrkdwn', text: `*연락처:*\n${phone}` },
          { type: 'mrkdwn', text: `*대상 주소:*\n${address || '-'}` },
          {
            type: 'mrkdwn',
            text: `*동/층/면적:*\n${dongNm || '-'} ${floorName || ''} (${targetArea || 0}㎡)`,
          },
          {
            type: 'mrkdwn',
            text: `*용도 변경:*\n${currentUseLabel || '-'} ➔ ${targetUseLabel || '-'}`,
          },
          {
            type: 'mrkdwn',
            text: `*검토 요약:*\n${summary.permitType || '-'} (통과 ${summary.pass ?? 0} / 중점 ${summary.caution ?? 0} / 제한 ${summary.fail ?? 0})`,
          },
        ],
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*추가 문의사항:*\n${memo || '없음'}`,
        },
      },
    ],
  };

  try {
    const slackRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slackPayload),
    });

    if (!slackRes.ok) {
      const errText = await slackRes.text();
      throw new Error(`Slack 응답 오류 (${slackRes.status}): ${errText}`);
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Slack consultation error:', error);
    return res.status(500).json({ error: 'Slack 알림 전송에 실패했습니다.' });
  }
}