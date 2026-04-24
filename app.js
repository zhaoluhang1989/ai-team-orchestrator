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
      '定义数据流与任务协作策略'
    ],
    backend: [
      text.includes('API') || text.includes('后端') ? '设计 API 与服务层' : '预留后端接口与任务编排协议',
      '设计数据模型与执行日志结构'
    ],
    frontend: [
      text.includes('界面') || text.includes('面板') ? '实现控制台界面与交互' : '实现任务面板与成员卡片',
      '接入状态更新与日志展示'
    ],
    qa: [
      '编写测试清单与验收标准',
      '执行冒烟检查并回归验证'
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
  render();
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
        <span class="status ${member.state === 'done' ? 'done' : member.state === 'working' ? 'working' : 'idle'}">${member.state === 'done' ? '完成' : member.state === 'working' ? '执行中' : '空闲'}</span>
      </div>
      <div class="progress-bar"><span style="width:${member.progress}%"></span></div>
      <div>${member.tasks.map(task => `<span class="task-chip">${task}</span>`).join('') || '<span class="task-chip">暂无任务</span>'}</div>
      <div class="member-footer">
        <span class="muted">进度 ${member.progress}%</span>
        ${member.id !== 'leader' ? `<button class="member-action" onclick="advanceMember('${member.id}')">推进状态</button>` : ''}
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

function renderStats() {
  document.getElementById('memberCount').textContent = state.members.length;
  document.getElementById('taskCount').textContent = state.members.reduce((n, m) => n + m.tasks.length, 0);
  document.getElementById('doneCount').textContent = state.members.filter(m => m.progress >= 100).length;
}

function render() {
  renderMembers();
  renderLogs();
  renderStats();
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
  const demo = '开发一个面向 AI 团队协作的多角色任务编排控制台，支持任务拆解、成员状态、活动日志和进度汇总。';
  document.getElementById('goalInput').value = demo;
  decomposeGoal(demo);
});

window.advanceMember = advanceMember;
render();
