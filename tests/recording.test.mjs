import test from 'node:test';
import assert from 'node:assert/strict';
import {isEnglish, recordingIssues} from '../assets/site/core/recording.js';

const state = (check, connection = 'level') => ({connection, recordingCheck:check});
const ids = value => recordingIssues(value).map(issue => issue.id);

test('english is any en code, nothing else', () => {
  for (const code of ['en', 'EN', 'en-US', 'en_GB', ' en ']) assert.equal(isEnglish(code), true, code);
  for (const code of ['ru', 'de', 'eng', 'english', '', null, undefined]) assert.equal(isEnglish(code), false, String(code));
});
test('music on and a non-english interface both warn', () => {
  assert.deepEqual(ids(state({music:true, language:'ru', languageName:'Русский'})), ['music', 'language']);
  assert.equal(recordingIssues(state({music:false, language:'ru', languageName:'Русский'}))[0].text, 'язык интерфейса — Русский');
  assert.deepEqual(ids(state({music:false, language:'en-US'})), []);
});
test('unknown values and a missing connection never warn', () => {
  assert.deepEqual(ids(state({music:null, language:null})), []);
  assert.deepEqual(ids(state(undefined)), []);
  assert.deepEqual(ids({connection:'level'}), []);
  for (const connection of ['offline', 'closed', 'starting', 'waiting', 'error'])
    assert.deepEqual(ids(state({music:true, language:'ru'}, connection)), [], connection);
  assert.deepEqual(ids(state({music:true}, 'menu')), ['music']);
});
test('buttons use the commands from the adapter contract', () => {
  assert.deepEqual(recordingIssues(state({music:true, language:'ru'})).map(issue => issue.command), ['recording.music.off', 'recording.language.english']);
});
