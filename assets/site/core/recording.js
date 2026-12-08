import {h, notify} from './ui.js';

// CORE-23: before recording the game should be in English with the music off.
// state.recordingCheck = {music, language, languageName, note?}; missing values are unknown and never warn.
export const isEnglish = code => /^en(?:$|[-_])/i.test(String(code || '').trim());

export function recordingIssues(state) {
  const check = state?.recordingCheck;
  if (!check || !['menu','level'].includes(state.connection)) return [];
  const issues = [];
  if (check.music === true) issues.push({id:'music', text:'музыка включена', label:'Отключить музыку', command:'recording.music.off'});
  if (check.language && !isEnglish(check.language))
    issues.push({id:'language', text:'язык интерфейса — ' + (check.languageName || check.language), label:'Переключить на английский', command:'recording.language.english'});
  return issues;
}

// Yellow notice on the main page; it disappears by itself once the adapter confirms the fix.
export function mountRecordingCheck(parent, before, context) {
  const {bridge, config} = context;
  const storageKey = 'game-helper:' + (config.id || config.name) + ':recording-hidden';
  const text = h('span', {class:'recording-text'});
  const note = h('small', {class:'recording-note'});
  const buttons = h('div', {class:'inline wrap'});
  const hide = h('button', {type:'button', class:'quiet recording-hide', title:'Скрыть до следующего изменения', 'aria-label':'Скрыть предупреждение'}, '×');
  const root = h('div', {class:'recording-check', role:'status', hidden:true},
    h('div', {class:'recording-body'}, h('strong', {}, '⚠ Перед записью: '), text, note), buttons, hide);
  parent.insertBefore(root, before);
  let signature = '';
  const hidden = () => {try {return sessionStorage.getItem(storageKey) === signature} catch {return false}};
  hide.addEventListener('click', () => {try {sessionStorage.setItem(storageKey, signature)} catch {} root.hidden = true});
  const button = issue => {
    const node = h('button', {type:'button', 'data-command':issue.command}, issue.label);
    node.addEventListener('click', async () => {
      try {const response = await bridge.call(issue.command, {}); if (response?.result?.message) notify(response.result.message)}
      catch (error) {notify(error.message)}
    });
    return node;
  };
  let rendered = null;
  bridge.subscribe(state => {
    const issues = recordingIssues(state);
    signature = issues.map(issue => issue.id).join('+');
    root.hidden = !issues.length || hidden();
    if (root.hidden) return;
    text.textContent = issues.map(issue => issue.text).join(' · ') + '.';
    note.textContent = state.recordingCheck.note || '';
    note.hidden = !note.textContent;
    // Rebuild only when the set of problems changes, so a status refresh never swallows a click.
    if (rendered !== signature) {buttons.replaceChildren(...issues.map(button)); rendered = signature}
    for (const node of buttons.children) {
      const item = bridge.available(node.dataset.command);
      node.disabled = !item.enabled; node.title = item.enabled ? '' : item.reason;
    }
  });
  return root;
}
