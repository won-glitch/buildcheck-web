// HTTP 성공과 서버가 확인한 접수 성공을 모두 확인해야 한다.
export async function submitConsultation(payload, fetchImpl = fetch) {
  const response = await fetchImpl('/api/consult', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error('Consultation HTTP error');
  const result = await response.json();
  if (result?.success !== true) throw new Error('Consultation not confirmed');
  return result;
}
