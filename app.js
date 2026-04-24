const REPO_OWNER = 'zhaoluhang1989';
const REPO_NAME = 'ai-team-orchestrator';
const PAGES_URL = `https://${REPO_OWNER}.github.io/${REPO_NAME}/`;

const members = [
  {
    id: 'leader',
    name: '团队负责人',
    role: 'Leader',
    agent: 'Claude Code',
    state: 'idle',
    progress: 0,
    summary: '负责拆解任务、协调资源、汇总结果',
    tasks: []
  },
  {
    id: 'architect',
    name: '架构师',
    role: 'architect',
    agent: 'Claude Code',
    state: 'idle',
    progress: 0,
    summary: '设计系统结构、边界、模块关系',
    tasks: []
  },
  {
    id: 'backend',
    name: '后端工程师',
    role: 'backend',
    agent: 'Claude Code',
    state: 'idle',
    progress: 0,
    summary: 'API、数据层、服务逻辑',
    tasks: []
  },
  {
    id: 'frontend',
    name: '前端工程师',
    role: 'frontend',
    agent: 'Claude Code',
    state: 'idle',
    progress: 0,
    summary: '界面、交互、状态管理',
    tasks: []
  },
  {
    id: 'qa',
    name: '测试工程师',
    role: 'qa',
    agent: 'Claude Code',
    state: 'idle',
    progress: 0,
    summary: '测试计划、冒烟测试、验收',
    tasks: []
  }
];

const state = {
  members: structuredClone(members),
  logs: [
    { actor: '系统', text: '团队所有成员都已就绪，等待任务分配。', time: now() }
  ],
  goal: ''
};

function now() {
  return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function addLog(actor, text) {
  state.logs.unshift({ actor, text, time: now() });
  renderLogs();
}

function roleTasks(goal) {
  const text = goal.trim();
  return {
    leader: [
      `拆解目标: ${text}`,
      '跟踪团队执行状态',
      '汇总最终交付物'
    ],
    architect: [
      text.includes('平台') || text.includes('系统') ? '设计模块边界与页面结构' : '设计系统架构草案',
      '定义数据流与任务协作策略',
      '确认角色协同协议'
    ],
    backend: [
      text.includes('API') || text.includes('后端') ? '设计 API 与服务层' : '预留后端接口与任务编排协议',
      '设计数据模型与执行日志结构',
      '预留任务队列与事件总线'
    ],
    frontend: [
      text.includes('界面') || text.includes('面板') ? '实现控制台界面与交互' : '实现任务面板与成员卡片',
      '接入状态更新与日志展示',
      '补充交付摘要和任务看板'
    ],
    qa: [
      '编写测试清单与验收标准',
      '执行冒烟检查并回归验证',
      '标记风险与阻塞项'
    ]
  };
}

function decomposeGoal(goal) {
  const tasks = roleTasks(goal);
  state.goal = goal;
  document.getElementById('projectGoalPreview').textContent = goal;
  document.getElementById('leaderBrief').textContent = `Leader 已接收目标: ${goal}。系统已完成拆解并开始分配。`;
  document.getElementById('leaderStatus').textContent = '执行中';
  document.getElementById('leaderStatus').className = 'status working';

  state.members = state.members.map(member => {
    const assigned = tasks[member.id] || [];
    const isLeader = member.id === 'leader';
    return {
      ...member,
      tasks: assigned,
      state: assigned.length ? 'working' : 'idle',
      progress: isLeader ? 15 : 20
    };
  });

  addLog('Leader', `收到新目标: ${goal}`);
  addLog('Leader', '已完成任务拆解，并分发给 Architect / Backend / Frontend / QA。');
  addLog('Architect', '已开始输出架构拆分。');
  addLog('Backend', '已开始整理接口与执行流程。');
  addLog('Frontend', '已开始搭建控制台交互层。');
  addLog('QA', '已开始生成测试清单。');
  render();
}

function advanceMember(memberId) {
  state.members = state.members.map(member => {
    if (member.id !== memberId) return member;
    const next = Math.min(member.progress + 40, 100);
    const done = next >= 100;
    addLog(member.name, done ? '任务已完成，等待 Leader 汇总。' : '推进了当前任务，进度继续上升。');
    return {
      ...member,
      progress: next,
      state: done ? 'done' : 'working'
    };
  });
  completeIfReady();
  render();
}

function blockMember(memberId) {
  state.members = state.members.map(member => {
    if (member.id !== memberId) return member;
    addLog(member.name, '报告阻塞，需要 Leader 协调资源。');
    return {
      ...member,
      state: 'blocked'
    };
  });
  document.getElementById('leaderStatus').textContent = '处理中';
  document.getElementById('leaderStatus').className = 'status working';
  document.getElementById('leaderBrief').textContent = '团队中出现阻塞，Leader 正在重新协调任务与资源。';
  addLog('Leader', '收到阻塞反馈，正在重新协调。');
  render();
}

function completeIfReady() {
  const allDone = state.members.filter(m => m.id !== 'leader').every(m => m.progress >= 100);
  if (allDone) {
    state.members = state.members.map(member => member.id === 'leader'
      ? { ...member, progress: 100, state: 'done', tasks: ['已汇总团队所有成果', '准备最终交付'] }
      : member);
    document.getElementById('leaderStatus').textContent = '完成';
    document.getElementById('leaderStatus').className = 'status done';
    document.getElementById('leaderBrief').textContent = '团队任务已全部完成，Leader 正在汇总并准备最终交付。';
    addLog('Leader', '所有成员已完成，正在汇总最终结果。');
  }
}

function generateSummary() {
  const blocked = state.members.filter(m => m.state === 'blocked');
  const done = state.members.filter(m => m.progress >= 100 && m.id !== 'leader');
  const doing = state.members.filter(m => m.state === 'working' && m.id !== 'leader');
  const text = [
    `目标\n${state.goal || '暂无目标'}`,
    `\n完成成员\n${done.length ? done.map(m => `- ${m.name}`).join('\n') : '- 暂无'}`,
    `\n进行中\n${doing.length ? doing.map(m => `- ${m.name}`).join('\n') : '- 暂无'}`,
    `\n阻塞\n${blocked.length ? blocked.map(m => `- ${m.name}`).join('\n') : '- 无'}`,
    `\n下一步\n- Leader 汇总结果\n- 继续推进 blocked / working 成员\n- 输出最终交付与演示链接`
  ].join('\n');
  document.getElementById('deliverySummary').textContent = text;
  addLog('Leader', '已生成当前项目交付摘要。');
}

function renderMembers() {
  const list = document.getElementById('memberList');
  list.innerHTML = state.members.map(member => `
    <article class="member-card">
      <div class="member-top">
        <div>
          <h4 class="member-name">${member.name} <span class="mini-tag">${member.role}</span></h4>
          <div class="member-sub">@ ${member.agent} · ${member.summary}</div>
        </div>
        <span class="status ${member.state === 'done' ? 'done' : member.state === 'blocked' ? 'blocked' : member.state === 'working' ? 'working' : 'idle'}">${member.state === 'done' ? '完成' : member.state === 'blocked' ? '阻塞' : member.state === 'working' ? '执行中' : '空闲'}</span>
      </div>
      <div class="progress-bar"><span class="${member.state === 'blocked' ? 'blocked' : ''}" style="width:${member.progress}%"></span></div>
      <div>${member.tasks.map(task => `<span class="task-chip">${task}</span>`).join('') || '<span class="task-chip">暂无任务</span>'}</div>
      <div class="member-footer">
        <span class="muted">进度 ${member.progress}%</span>
        ${member.id !== 'leader' ? `<div class="member-actions"><button class="member-action" onclick="advanceMember('${member.id}')">推进状态</button><button class="member-danger" onclick="blockMember('${member.id}')">标记阻塞</button></div>` : ''}
      </div>
    </article>
  `).join('');
}

function renderLogs() {
  const el = document.getElementById('activityLog');
  el.innerHTML = state.logs.map(log => `
    <div class="log-item">
      <div class="time">${log.time}</div>
      <div><span class="actor">${log.actor}</span> · ${log.text}</div>
    </div>
  `).join('');
}

function renderTaskBoard() {
  const columns = {
    todo: [],
    doing: [],
    done: []
  };
  for (const member of state.members.filter(m => m.id !== 'leader')) {
    for (const task of member.tasks) {
      const card = { task, owner: member.name, state: member.state, progress: member.progress };
      if (member.progress >= 100) columns.done.push(card);
      else if (member.state === 'working' || member.state === 'blocked') columns.doing.push(card);
      else columns.todo.push(card);
    }
  }
  document.getElementById('taskBoard').innerHTML = [
    ['待开始', columns.todo],
    ['进行中', columns.doing],
    ['已完成', columns.done]
  ].map(([title, items]) => `
    <div class="board-column">
      <h4>${title} (${items.length})</h4>
      ${items.length ? items.map(item => `<div class="board-card"><strong>${item.task}</strong><div class="muted">${item.owner} · ${item.progress}%</div></div>`).join('') : '<div class="board-card"><div class="muted">暂无</div></div>'}
    </div>
  `).join('');
}

function renderStats() {
  document.getElementById('memberCount').textContent = state.members.length;
  document.getElementById('taskCount').textContent = state.members.reduce((n, m) => n + m.tasks.length, 0);
  document.getElementById('doneCount').textContent = state.members.filter(m => m.progress >= 100).length;
  document.getElementById('blockedCount').textContent = state.members.filter(m => m.state === 'blocked').length;
}

function renderPagesHint() {
  document.getElementById('pagesHint').innerHTML = `仓库 Pages 启用后，公开地址会是<br><a class="github-link" href="${PAGES_URL}" target="_blank" rel="noreferrer">${PAGES_URL}</a>`;
}

function render() {
  renderMembers();
  renderLogs();
  renderStats();
  renderTaskBoard();
  renderPagesHint();
}

document.getElementById('decomposeBtn').addEventListener('click', () => {
  const goal = document.getElementById('goalInput').value.trim();
  if (!goal) {
    addLog('系统', '你还没有输入任务目标。');
    return;
  }
  decomposeGoal(goal);
});

document.getElementById('demoBtn').addEventListener('click', () => {
  const demo = '开发一个面向 AI 团队协作的多角色任务编排控制台，支持任务拆解、成员状态、活动日志、任务看板和交付摘要。';
  document.getElementById('goalInput').value = demo;
  decomposeGoal(demo);
  generateSummary();
});

document.getElementById('shipBtn').addEventListener('click', generateSummary);

window.advanceMember = advanceMember;
window.blockMember = blockMember;
render();
