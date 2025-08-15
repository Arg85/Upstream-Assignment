import axios from 'axios';

export default async function generateRationale(task) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    // graceful degradation
    return ruleBasedRationale(task);
  }
  console.log(task,"TSK----------------->")
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const prompt = `Give a concise 1-2 sentence risk rationale for this software task. 
  Emphasize urgency, unresolved dependencies, and status. 
  Task: ${JSON.stringify({
    title: task.title,
    dueDate: task.dueDate,
    status: task.status,
    dependencies: task.dependencies,
    riskScore: task.riskScore
  })}`;

  try {
    const res = await axios.post('https://api.openai.com/v1/chat/completions', {
      model, messages: [{ role: 'user', content: prompt }], temperature: 0.2
    }, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    console.log(res,"ressssss")
    return (res.data?.choices?.[0]?.message?.content || '').trim() || ruleBasedRationale(task);
  } catch (e) {
    console.warn('AI rationale failed; using rule-based. Error:', e.message);
    return ruleBasedRationale(task);
  }
}

function ruleBasedRationale(task){
  const dep = (task.dependencies?.length || 0);
  const urgency = (() => {
    const daysLeft = Math.max(0, Math.floor((new Date(task.dueDate) - new Date())/(1000*60*60*24)));
    if (daysLeft < 3) return 'very near due date';
    if (daysLeft < 7) return 'upcoming due date';
    return 'comfortable timeline';
  })();
  return `Score ${task.riskScore} due to ${dep} unresolved dependenc${dep===1?'y':'ies'}, ${urgency}, status "${task.status}".`;
}
