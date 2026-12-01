'use strict';
const fs=require('node:fs'),path=require('node:path'),arena=require('../source/code-arena.js');
const target=path.join(__dirname,'templates');fs.mkdirSync(target,{recursive:true});
for(const c of arena.challenges)fs.writeFileSync(path.join(target,c.id+'.py'),arena.pythonExercise(c));
fs.writeFileSync(path.join(__dirname,'fixtures.json'),JSON.stringify(arena.challenges.map(({id,title,chapter,lesson,skill,tests})=>({id,title,chapter,lesson,skill,tests})),null,2)+'\n');
console.log('Generated 16 Python templates and 128 assessment cases.');
